"""
Rule-based resume parser — FREE, no AI, no external APIs.
Uses pdfplumber for PDF text extraction plus regex for field detection.

Always returns a safe dict — never raises to caller.
"""

import re
import os
from typing import Optional, List

try:
    import pdfplumber
    PDFPLUMBER_AVAILABLE = True
except ImportError:
    PDFPLUMBER_AVAILABLE = False

from app.utils.skill_dictionary import SKILL_SET


# ── Helpers ──────────────────────────────────────────────────────────────────

def _extract_text_from_pdf(file_path: str) -> str:
    """Extract all text from a PDF file using pdfplumber."""
    if not PDFPLUMBER_AVAILABLE:
        print("[ResumeParser] pdfplumber not installed — returning empty text.")
        return ""
    try:
        text_parts = []
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text_parts.append(page_text)
        return "\n".join(text_parts)
    except Exception as e:
        print(f"[ResumeParser] PDF extraction failed: {e}")
        return ""


def _extract_text_from_txt(file_path: str) -> str:
    """Fallback extractor for plain-text resumes."""
    try:
        with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
            return f.read()
    except Exception as e:
        print(f"[ResumeParser] TXT extraction failed: {e}")
        return ""


def extract_text(file_path: str) -> str:
    """Smart dispatcher: chooses PDF or plain-text extractor by extension."""
    ext = os.path.splitext(file_path)[1].lower()
    if ext == ".pdf":
        return _extract_text_from_pdf(file_path)
    elif ext in (".txt", ".md"):
        return _extract_text_from_txt(file_path)
    else:
        # Try PDF first, fall back to text
        text = _extract_text_from_pdf(file_path)
        if not text:
            text = _extract_text_from_txt(file_path)
        return text


def extract_skills(text: str) -> list[str]:
    """
    Case-insensitive substring-match against SKILL_SET.
    Returns a deduped list of matched skill names (original casing from dict).
    """
    lower_text = text.lower()
    found = []
    for skill in SKILL_SET:
        # Use word-boundary-aware regex so "java" doesn't match inside "javascript"
        # unless "javascript" is also in the set.
        pattern = r"\b" + re.escape(skill.lower()) + r"\b"
        if re.search(pattern, lower_text):
            found.append(skill)
    return list(dict.fromkeys(found))  # preserve order, dedup


def extract_experience(text: str) -> int:
    """
    Detect experience from patterns like:
      - "5 years of experience"
      - "3+ years"
      - "2 yrs"
    Returns the maximum number found (0 if nothing detected).
    """
    patterns = [
        r"(\d+)\+?\s+years?\s+of\s+experience",
        r"(\d+)\+?\s+years?",
        r"(\d+)\+?\s+yrs?",
        r"experience\s+of\s+(\d+)\+?\s+years?",
    ]
    matches = []
    for pattern in patterns:
        for match in re.finditer(pattern, text, re.IGNORECASE):
            try:
                matches.append(int(match.group(1)))
            except (ValueError, IndexError):
                pass
    return max(matches) if matches else 0


def extract_education(text: str) -> Optional[str]:
    """
    Detect highest education level via keyword matching.
    Returns a descriptive string or None.
    """
    lower = text.lower()
    if any(kw in lower for kw in ["phd", "ph.d", "doctorate", "doctoral"]):
        return "PhD"
    if any(kw in lower for kw in ["master", "msc", "m.tech", "mba", "m.e"]):
        return "Masters"
    if any(kw in lower for kw in ["bachelor", "b.tech", "bsc", "b.e", "undergraduate", "b.sc"]):
        return "Bachelors"
    if any(kw in lower for kw in ["diploma", "polytechnic"]):
        return "Diploma"
    if any(kw in lower for kw in ["12th", "hsc", "higher secondary", "intermediate"]):
        return "Higher Secondary"
    return None


def extract_email(text: str) -> Optional[str]:
    """
    Extract the first valid email address found in the resume text.
    """
    pattern = r"[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}"
    match = re.search(pattern, text)
    return match.group(0) if match else None


def extract_phone(text: str) -> Optional[str]:
    """
    Extract a phone / mobile number from the resume.
    Handles formats like:
      +91 7386842524 | 7386842524 | +1-800-555-1234 | (800) 555-1234
    Returns a cleaned string or None.
    """
    patterns = [
        r"(?:\+?\d{1,3}[\s\-]?)?\(?\d{3,5}\)?[\s\-]?\d{3,5}[\s\-]?\d{3,5}",
        r"\+?\d[\d\s\-\.]{8,14}\d",
    ]
    for pattern in patterns:
        match = re.search(pattern, text)
        if match:
            raw = match.group(0).strip()
            # Clean up and validate — must have at least 7 digits
            digits = re.sub(r"\D", "", raw)
            if len(digits) >= 7:
                return raw
    return None


def extract_name(text: str) -> Optional[str]:
    """
    Heuristic: the first non-empty line that is NOT an email/phone/URL
    and looks like a proper name.
    """
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    potential_names = []
    
    # Common words to ignore in name lines (titles/sections)
    ignore_words = {"SOFTWARE", "ENGINEER", "DEVELOPER", "RESUME", "CURRICULUM", "VITAE", "SUMMARY", "PROFILE", "OBJECTIVE"}
    
    for line in lines[:15]:
        # Skip lines that look like contact info
        if "@" in line or "http" in line or "www." in line:
            continue
        # Skip if it's mostly digits (phone/zip)
        if re.search(r"\d{7,}", line):
            continue
            
        # Clean the line from common separators but keep words
        cleaned_line = re.sub(r"[|:/\\]", " ", line)
        words = cleaned_line.split()
        
        if not words:
            continue
            
        # Check if first few words look like a name (Capitalized)
        name_candidate_words = []
        for w in words:
            word_clean = re.sub(r"[^a-zA-Z]", "", w)
            if not word_clean:
                continue
            if word_clean.upper() in ignore_words:
                break
            
            # Accept if first char is upper, OR if it's the 2nd/3rd word (OCR often misses case)
            if word_clean[0].isupper() or len(name_candidate_words) >= 1:
                name_candidate_words.append(word_clean)
            else:
                break
                
        if len(name_candidate_words) >= 2:
            # We found a multi-word name on one line
            return " ".join(name_candidate_words[:3]) # Limit to 3 words for safety
        elif len(name_candidate_words) == 1:
            potential_names.append(name_candidate_words[0])

    # If we didn't find a multi-word name on one line, try combining the first two single-word lines
    if len(potential_names) >= 2:
        return f"{potential_names[0]} {potential_names[1]}"
    elif len(potential_names) == 1:
        return potential_names[0]
        
    return None


def extract_location(text: str, exclude_name: Optional[str] = None) -> Optional[str]:
    """
    Try to detect a city / location from common resume patterns.
    Looks for patterns like "City, State", "Hyderabad", "New York, NY", etc.
    """
    patterns = [
        # "Location: Hyderabad" style
        r"(?:location|city|address|residence)\s*[:\-]\s*([^\n|,]{2,40})",
        # "City, State" or "City - State"
        r"\b([A-Z][a-z]+(?:\s[A-Z][a-z]+)?)\s*[,\-]\s*([A-Z]{2,3})\b",
    ]
    
    # Priority cities (Common in resume contexts)
    indian_cities = ["HYDERABAD", "BANGALORE", "BENGALURU", "MUMBAI", "PUNE", "DELHI", "CHENNAI", "KOLKATA", "GURGAON", "NOIDA", "AHMEDABAD", "CHANDIGARH", "JAIPUR", "LUCKNOW"]
    
    lines = text.splitlines()
    header_text = "\n".join(lines[:15])
    
    # 1. First, check for known cities anywhere in the header
    for city in indian_cities:
        if re.search(r"\b" + city + r"\b", header_text, re.IGNORECASE):
            return city.capitalize()

    # 2. Then check patterns
    blacklist = ["SUMMARY", "PROFILE", "OBJECTIVE", "EXPERIENCE", "SKILLS", "EDUCATION", "CERTIFICATIONS", "LANGUAGES", "PROJECTS"]
    if exclude_name:
        blacklist.extend(exclude_name.upper().split())

    for pattern in patterns:
        match = re.search(pattern, header_text, re.IGNORECASE | re.MULTILINE)
        if match:
            found = match.group(1).strip()
            # If the found location is actually part of the name, ignore it
            if exclude_name and (found.upper() in exclude_name.upper() or exclude_name.upper() in found.upper()):
                continue
            if found.upper() in blacklist:
                continue
            return found
    return None


def extract_linkedin(text: str) -> Optional[str]:
    """Extract LinkedIn profile URL from resume text."""
    pattern = r"(?:https?://)?(?:www\.)?linkedin\.com/in/[\w\-]+"
    match = re.search(pattern, text, re.IGNORECASE)
    return match.group(0) if match else None


def extract_certifications(text: str) -> List[str]:
    """
    Extract certifications from resume text.
    Looks for a CERTIFICATIONS section and splits on common delimiters.
    """
    # Find the certifications section
    cert_section_match = re.search(
        r"CERTIFICATIONS?\s*\n([\s\S]{10,600}?)(?:\n[A-Z]{3,}|\Z)",
        text,
        re.IGNORECASE,
    )
    if not cert_section_match:
        return []

    section_text = cert_section_match.group(1)
    # Split on newlines, pipes, bullet points, or common separators
    raw_items = re.split(r"[|\n•\-–]", section_text)
    certs = []
    for item in raw_items:
        item = item.strip().strip("•-–").strip()
        # Filter out junk: too short, all-lowercase noise, etc.
        if item and len(item) > 4 and not item.lower().startswith("see "):
            certs.append(item)
    return certs[:12]  # cap at 12 to avoid noise


def extract_current_company(text: str) -> Optional[str]:
    """
    Try to detect the most recent / current employer.
    Looks for patterns near "Present" or "Current" in experience section.
    """
    # Pattern: Company Name — ... Present  OR  Company Name | ... – Present
    patterns = [
        r"^([A-Z][^\n]{3,50}?)\s*[—\-–|]\s*.{0,60}(?:Present|Current)",
        r"([A-Z][a-zA-Z\s&,.]+)\s*(?:—|–|-)\s*(?:Software|Associate|Senior|Junior|Lead|Engineer|Developer|Manager|Analyst)",
    ]
    lines = text.splitlines()
    for line in lines:
        for pattern in patterns:
            match = re.search(pattern, line, re.IGNORECASE)
            if match:
                company = match.group(1).strip()
                # Skip if it looks like a section header
                if company.upper() not in ["PROFESSIONAL EXPERIENCE", "EXPERIENCE", "WORK EXPERIENCE"]:
                    return company
    return None


def extract_headline(text: str) -> Optional[str]:
    """
    Try to extract a professional headline / title from resume.
    Usually found in the 2nd or 3rd non-empty line after the name.
    Patterns like "Associate Software Engineer | Frontend / Angular Developer"
    """
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    keyword_patterns = [
        r"(engineer|developer|designer|analyst|manager|architect|consultant|specialist|intern|trainee|lead|senior|junior|associate)",
    ]
    for line in lines[1:8]:
        if re.search("|".join(keyword_patterns), line, re.IGNORECASE):
            # Looks like a job title / headline
            if len(line) < 120:
                return line
    return None


def extract_previous_companies(text: str, current_company: Optional[str] = None) -> Optional[str]:
    """
    Extract a comma-separated list of previous employers.
    Looks for company names that are NOT the current company.
    """
    patterns = [
        r"^([A-Z][^\n]{3,50}?)\s*[—\-–|]\s*.{0,60}(?:\d{4}|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)",
    ]
    companies = []
    lines = text.splitlines()
    for line in lines:
        for pattern in patterns:
            match = re.search(pattern, line)
            if match:
                company = match.group(1).strip()
                # Clean up junk
                if company.upper() in ["PROFESSIONAL EXPERIENCE", "EXPERIENCE", "WORK EXPERIENCE", "TRAINING & EARLY EXPERIENCE"]:
                    continue
                if current_company and company.lower() == current_company.lower():
                    continue
                if company not in companies:
                    companies.append(company)
    
    return ", ".join(companies) if companies else None


def extract_bio(text: str) -> Optional[str]:
    """
    Extract the professional summary / bio section.
    Looks for sections like "SUMMARY", "PROFILE", or "OBJECTIVE".
    """
    patterns = [
        r"(?:SUMMARY|PROFESSIONAL SUMMARY|PROFILE|OBJECTIVE)\s*\n([\s\S]{50,800}?)(?:\n[A-Z\s]{5,}|\Z)",
    ]
    for pattern in patterns:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            content = match.group(1).strip()
            # Clean up: remove multiple newlines/spaces
            content = re.sub(r"\s+", " ", content)
            return content
    return None


def extract_portfolio(text: str) -> Optional[str]:
    """
    Extract portfolio or personal website URL.
    Looks for github.io, personal domains, etc.
    """
    # Exclude linkedin.com which is handled separately
    pattern = r"(?:https?://)?(?:www\.)?([a-zA-Z0-9\-]+\.(?:github\.io|me|dev|com|net|org)(?:/[\w\-]*)?)"
    matches = re.finditer(pattern, text, re.IGNORECASE)
    for match in matches:
        url = match.group(0)
        if "linkedin.com" not in url.lower() and "email" not in url.lower():
            return url
    return None


# ── Public API ────────────────────────────────────────────────────────────────

def parse_resume(file_path: str) -> dict:
    """
    Parse a resume file and extract structured data.

    Returns:
        {
            "skills": List[str],
            "experience_years": int,
            "education": str | None,
            "full_name": str | None,
            "email": str | None,
            "phone": str | None,
            "location": str | None,
            "linkedin_url": str | None,
            "portfolio_url": str | None,
            "certifications": List[str],
            "current_company": str | None,
            "previous_companies": str | None,
            "headline": str | None,
            "bio": str | None,
            "raw_text_length": int  # for debug
        }
    Always returns a safe dict, never raises.
    """
    try:
        text = extract_text(file_path)
        if not text:
            return {
                "skills": [],
                "experience_years": 0,
                "education": None,
                "full_name": None,
                "email": None,
                "phone": None,
                "location": None,
                "linkedin_url": None,
                "portfolio_url": None,
                "certifications": [],
                "current_company": None,
                "previous_companies": None,
                "headline": None,
                "bio": None,
                "raw_text_length": 0,
            }

        skills = extract_skills(text)
        experience = extract_experience(text)
        education = extract_education(text)
        full_name = extract_name(text)
        
        # Split full_name into first and last if possible
        last_name = ""
        if full_name:
            parts = full_name.split()
            if len(parts) > 1:
                last_name = parts[-1]
                # If you want full_name to stay full, keep it. 
                # User asked to "add last name in profile", implying they want it separate.

        email = extract_email(text)
        phone = extract_phone(text)
        # Pass full_name to extract_location to avoid detecting name as location
        location = extract_location(text, exclude_name=full_name)
        linkedin_url = extract_linkedin(text)
        portfolio_url = extract_portfolio(text)
        certifications = extract_certifications(text)
        current_company = extract_current_company(text)
        previous_companies = extract_previous_companies(text, current_company)
        headline = extract_headline(text)
        bio = extract_bio(text)

        print(f"[ResumeParser] Parsed: name={full_name}, last={last_name}, email={email}, phone={phone}, "
              f"location={location}, skills={len(skills)}, exp={experience}, "
              f"certs={len(certifications)}, company={current_company}")

        return {
            "skills": skills,
            "experience_years": experience,
            "education": education,
            "full_name": full_name,
            "last_name": last_name,
            "email": email,
            "phone": phone,
            "location": location,
            "linkedin_url": linkedin_url,
            "portfolio_url": portfolio_url,
            "certifications": certifications,
            "current_company": current_company,
            "previous_companies": previous_companies,
            "headline": headline,
            "bio": bio,
            "raw_text_length": len(text),
        }

    except Exception as e:
        print(f"[ResumeParser] parse_resume failed: {e}")
        return {
            "skills": [],
            "experience_years": 0,
            "education": None,
            "full_name": None,
            "last_name": None,
            "email": None,
            "phone": None,
            "location": None,
            "linkedin_url": None,
            "portfolio_url": None,
            "certifications": [],
            "current_company": None,
            "previous_companies": None,
            "headline": None,
            "bio": None,
            "raw_text_length": 0,
        }

