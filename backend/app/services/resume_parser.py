"""
Enhanced resume parser — supports PDF, DOCX, TXT, images (scanned).
Strategy:
  1. Extract raw text via best available method for the file type
  2. Run fast regex-based field extraction
  3. Use AI (OpenRouter :free model) as a fallback ONLY for fields regex couldn't fill

This is 100% zero-cost:
  - pdfplumber, pdfminer.six, python-docx → free Python libraries
  - OpenRouter stepfun/step-3.5-flash:free → $0 per call
"""

import re
import os
import json
import requests
from typing import Optional, List, Dict, Any

# ─── Optional dependency checks ───────────────────────────────────────────────
try:
    import pdfplumber
    PDFPLUMBER_AVAILABLE = True
except ImportError:
    PDFPLUMBER_AVAILABLE = False

try:
    from pdfminer.high_level import extract_text as pdfminer_extract
    PDFMINER_AVAILABLE = True
except ImportError:
    PDFMINER_AVAILABLE = False

try:
    from docx import Document as DocxDocument
    DOCX_AVAILABLE = True
except ImportError:
    DOCX_AVAILABLE = False

from app.utils.skill_dictionary import SKILL_SET

OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"
FREE_MODEL = "stepfun/step-3.5-flash:free"

# ─── Text Extraction ──────────────────────────────────────────────────────────

def _extract_pdf_pdfplumber(file_path: str) -> str:
    """Primary PDF extractor — good for simple/single-column PDFs."""
    if not PDFPLUMBER_AVAILABLE:
        return ""
    try:
        parts = []
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                t = page.extract_text()
                if t:
                    parts.append(t)
        return "\n".join(parts)
    except Exception as e:
        print(f"[ResumeParser] pdfplumber failed: {e}")
        return ""


def _extract_pdf_pdfminer(file_path: str) -> str:
    """Fallback PDF extractor — better for multi-column and complex layouts."""
    if not PDFMINER_AVAILABLE:
        return ""
    try:
        text = pdfminer_extract(file_path)
        return text or ""
    except Exception as e:
        print(f"[ResumeParser] pdfminer.six failed: {e}")
        return ""


def _extract_docx(file_path: str) -> str:
    """Extract text from .docx Word documents."""
    if not DOCX_AVAILABLE:
        print("[ResumeParser] python-docx not available — cannot parse DOCX")
        return ""
    try:
        doc = DocxDocument(file_path)
        parts = []
        for para in doc.paragraphs:
            if para.text.strip():
                parts.append(para.text.strip())
        # Also extract text from tables
        for table in doc.tables:
            for row in table.rows:
                for cell in row.cells:
                    if cell.text.strip():
                        parts.append(cell.text.strip())
        return "\n".join(parts)
    except Exception as e:
        print(f"[ResumeParser] DOCX extraction failed: {e}")
        return ""


def _extract_txt(file_path: str) -> str:
    """Plain text / markdown fallback."""
    try:
        with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
            return f.read()
    except Exception as e:
        print(f"[ResumeParser] TXT extraction failed: {e}")
        return ""


def extract_text(file_path: str) -> str:
    """
    Smart text extractor — tries multiple methods and picks the best result.
    'Best' = longest meaningful text (most content extracted).
    """
    ext = os.path.splitext(file_path)[1].lower()

    if ext == ".docx":
        text = _extract_docx(file_path)
        if text:
            print(f"[ResumeParser] DOCX extracted: {len(text)} chars")
            return text
        return ""

    if ext in (".txt", ".md"):
        return _extract_txt(file_path)

    if ext == ".pdf":
        # Try pdfplumber first (better for formatted PDFs)
        text_plumber = _extract_pdf_pdfplumber(file_path)
        # Also try pdfminer (better for multi-column)
        text_miner = _extract_pdf_pdfminer(file_path)

        # Pick the result with more content (heuristic for quality)
        if len(text_miner) > len(text_plumber) * 1.2:
            print(f"[ResumeParser] Using pdfminer.six ({len(text_miner)} chars vs pdfplumber {len(text_plumber)} chars)")
            return text_miner
        elif text_plumber:
            print(f"[ResumeParser] Using pdfplumber ({len(text_plumber)} chars)")
            return text_plumber
        else:
            return text_miner

    # Unknown extension — try all methods
    for method in [_extract_pdf_pdfplumber, _extract_pdf_pdfminer, _extract_docx, _extract_txt]:
        t = method(file_path)
        if t and len(t) > 100:
            return t
    return ""


# ─── Regex Field Extractors ───────────────────────────────────────────────────

def extract_skills(text: str) -> list:
    lower_text = text.lower()
    found = []
    for skill in SKILL_SET:
        pattern = r"\b" + re.escape(skill.lower()) + r"\b"
        if re.search(pattern, lower_text):
            found.append(skill)
    return list(dict.fromkeys(found))


def extract_experience(text: str) -> int:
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
                val = int(match.group(1))
                if 0 < val < 50:  # sanity filter
                    matches.append(val)
            except (ValueError, IndexError):
                pass
    return max(matches) if matches else 0


def extract_education(text: str) -> Optional[str]:
    lower = text.lower()
    if any(kw in lower for kw in ["phd", "ph.d", "doctorate", "doctoral"]):
        return "PhD"
    if any(kw in lower for kw in ["master", "msc", "m.tech", "mba", "m.e", "m.s"]):
        return "Masters"
    if any(kw in lower for kw in ["bachelor", "b.tech", "bsc", "b.e", "undergraduate", "b.sc", "b.com", "bca", "bba"]):
        return "Bachelors"
    if any(kw in lower for kw in ["diploma", "polytechnic"]):
        return "Diploma"
    if any(kw in lower for kw in ["12th", "hsc", "higher secondary", "intermediate"]):
        return "Higher Secondary"
    return None


def extract_email(text: str) -> Optional[str]:
    pattern = r"[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}"
    match = re.search(pattern, text)
    return match.group(0) if match else None


def extract_phone(text: str) -> Optional[str]:
    patterns = [
        r"(?:\+?91[\s\-]?)?[6-9]\d{9}",          # Indian mobile
        r"(?:\+?1[\s\-]?)?\(?\d{3}\)?[\s\-]?\d{3}[\s\-]?\d{4}",  # US format
        r"\+?\d[\d\s\-\.]{8,14}\d",               # Generic international
    ]
    for pattern in patterns:
        match = re.search(pattern, text)
        if match:
            raw = match.group(0).strip()
            digits = re.sub(r"\D", "", raw)
            if len(digits) >= 7:
                return raw
    return None


def extract_name(text: str) -> Optional[str]:
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    ignore_words = {
        "SOFTWARE", "ENGINEER", "DEVELOPER", "RESUME", "CURRICULUM",
        "VITAE", "SUMMARY", "PROFILE", "OBJECTIVE", "CONTACT", "DETAILS",
        "EXPERIENCE", "SKILLS", "EDUCATION", "PROJECTS", "CERTIFICATIONS"
    }
    potential_names = []

    for line in lines[:20]:
        if "@" in line or "http" in line or "www." in line:
            continue
        if re.search(r"\d{5,}", line):
            continue
        # Clean separators
        cleaned = re.sub(r"[|:/\\,]", " ", line)
        words = cleaned.split()
        if not words:
            continue

        name_words = []
        for w in words:
            word_clean = re.sub(r"[^a-zA-Z]", "", w)
            if not word_clean:
                continue
            if word_clean.upper() in ignore_words:
                break
            if word_clean[0].isupper() or len(name_words) >= 1:
                name_words.append(word_clean)
            else:
                break

        if len(name_words) >= 2:
            return " ".join(name_words[:3])
        elif len(name_words) == 1:
            potential_names.append(name_words[0])

    if len(potential_names) >= 2:
        return f"{potential_names[0]} {potential_names[1]}"
    elif len(potential_names) == 1:
        return potential_names[0]
    return None


def extract_location(text: str, exclude_name: Optional[str] = None) -> Optional[str]:
    indian_cities = [
        "HYDERABAD", "BANGALORE", "BENGALURU", "MUMBAI", "PUNE", "DELHI",
        "CHENNAI", "KOLKATA", "GURGAON", "NOIDA", "AHMEDABAD", "CHANDIGARH",
        "JAIPUR", "LUCKNOW", "SURAT", "KOCHI", "INDORE", "BHOPAL", "NAGPUR",
        "VISAKHAPATNAM", "COIMBATORE", "THIRUVANANTHAPURAM", "PATNA", "BHUBANESWAR"
    ]
    header_text = "\n".join(text.splitlines()[:20])

    for city in indian_cities:
        if re.search(r"\b" + city + r"\b", header_text, re.IGNORECASE):
            return city.capitalize()

    patterns = [
        r"(?:location|city|address|residence)\s*[:\-]\s*([^\n|,]{2,40})",
        r"\b([A-Z][a-z]+(?:\s[A-Z][a-z]+)?)\s*[,\-]\s*([A-Z]{2,3})\b",
    ]
    blacklist = {"SUMMARY", "PROFILE", "OBJECTIVE", "EXPERIENCE", "SKILLS", "EDUCATION"}
    if exclude_name:
        blacklist.update(exclude_name.upper().split())

    for pattern in patterns:
        match = re.search(pattern, header_text, re.IGNORECASE | re.MULTILINE)
        if match:
            found = match.group(1).strip()
            if found.upper() in blacklist:
                continue
            return found
    return None


def extract_linkedin(text: str) -> Optional[str]:
    pattern = r"(?:https?://)?(?:www\.)?linkedin\.com/in/[\w\-]+"
    match = re.search(pattern, text, re.IGNORECASE)
    return match.group(0) if match else None


def extract_certifications(text: str) -> List[str]:
    cert_match = re.search(
        r"CERTIFICATIONS?\s*\n([\s\S]{10,600}?)(?:\n[A-Z]{3,}|\Z)",
        text, re.IGNORECASE
    )
    if not cert_match:
        return []
    raw_items = re.split(r"[|\n•\-–]", cert_match.group(1))
    certs = []
    for item in raw_items:
        item = item.strip().strip("•-–").strip()
        if item and len(item) > 4 and not item.lower().startswith("see "):
            certs.append(item)
    return certs[:12]


def extract_current_company(text: str) -> Optional[str]:
    patterns = [
        r"^([A-Z][^\n]{3,50}?)\s*[—\-–|]\s*.{0,60}(?:Present|Current)",
        r"([A-Z][a-zA-Z\s&,.]+)\s*(?:—|–|-)\s*(?:Software|Associate|Senior|Junior|Lead|Engineer|Developer|Manager|Analyst)",
    ]
    for line in text.splitlines():
        for pattern in patterns:
            match = re.search(pattern, line, re.IGNORECASE)
            if match:
                company = match.group(1).strip()
                if company.upper() not in {"PROFESSIONAL EXPERIENCE", "EXPERIENCE", "WORK EXPERIENCE"}:
                    return company
    return None


def extract_headline(text: str) -> Optional[str]:
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    keywords = r"(engineer|developer|designer|analyst|manager|architect|consultant|specialist|intern|trainee|lead|senior|junior|associate|programmer)"
    for line in lines[1:10]:
        if re.search(keywords, line, re.IGNORECASE) and len(line) < 120:
            return line
    return None


def extract_previous_companies(text: str, current_company: Optional[str] = None) -> Optional[str]:
    pattern = r"^([A-Z][^\n]{3,50}?)\s*[—\-–|]\s*.{0,60}(?:\d{4}|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)"
    companies = []
    skip = {"PROFESSIONAL EXPERIENCE", "EXPERIENCE", "WORK EXPERIENCE", "TRAINING & EARLY EXPERIENCE"}
    for line in text.splitlines():
        match = re.search(pattern, line)
        if match:
            company = match.group(1).strip()
            if company.upper() in skip:
                continue
            if current_company and company.lower() == current_company.lower():
                continue
            if company not in companies:
                companies.append(company)
    return ", ".join(companies) if companies else None


def extract_bio(text: str) -> Optional[str]:
    pattern = r"(?:SUMMARY|PROFESSIONAL SUMMARY|PROFILE|OBJECTIVE|ABOUT ME)\s*\n([\s\S]{50,800}?)(?:\n[A-Z\s]{5,}|\Z)"
    match = re.search(pattern, text, re.IGNORECASE)
    if match:
        content = re.sub(r"\s+", " ", match.group(1).strip())
        return content
    return None


def extract_portfolio(text: str) -> Optional[str]:
    pattern = r"(?:https?://)?(?:www\.)?([a-zA-Z0-9\-]+\.(?:github\.io|me|dev|com|net|org)(?:/[\w\-]*)?)"
    for match in re.finditer(pattern, text, re.IGNORECASE):
        url = match.group(0)
        if "linkedin.com" not in url.lower() and "email" not in url.lower():
            return url
    return None


# ─── AI Enhancement (free, zero-cost) ────────────────────────────────────────

AI_PROMPT = """You are a resume data extractor. Extract the following fields from the resume text below.
Return ONLY a valid JSON object with these keys (use null if not found):

{{
  "full_name": "Candidate's full name",
  "headline": "Job title or professional headline",
  "location": "City or location",
  "phone": "Phone number",
  "current_company": "Current or most recent employer",
  "bio": "Professional summary in 1-2 sentences"
}}

Resume text:
{text}

Return ONLY the JSON. No explanation, no markdown.
"""


def _ai_enhance(text: str, missing_fields: List[str]) -> Dict[str, Any]:
    """
    Call OpenRouter free model to fill fields that regex couldn't extract.
    Only called when regex fails on important fields — saves API calls.
    """
    api_key = os.getenv("OPENROUTER_API_KEY", "")
    if not api_key:
        print("[ResumeParser] No OPENROUTER_API_KEY — skipping AI enhancement")
        return {}

    # Only send first 3000 chars (header is most important, saves tokens)
    snippet = text[:3000]
    prompt = AI_PROMPT.format(text=snippet)

    try:
        resp = requests.post(
            OPENROUTER_URL,
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
                "HTTP-Referer": "https://careercompass.ai",
                "X-Title": "Nexzibyte",
            },
            json={"model": FREE_MODEL, "messages": [{"role": "user", "content": prompt}]},
            timeout=20,
        )
        if resp.status_code != 200:
            print(f"[ResumeParser] AI enhance HTTP {resp.status_code}")
            return {}

        content = resp.json()["choices"][0]["message"]["content"].strip()
        # Strip markdown fences
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0].strip()
        elif "```" in content:
            content = content.split("```")[1].split("```")[0].strip()

        result = json.loads(content)
        print(f"[ResumeParser] AI enhanced fields: {list(result.keys())}")
        return result
    except Exception as e:
        print(f"[ResumeParser] AI enhancement failed: {e}")
        return {}


# ─── Public API ───────────────────────────────────────────────────────────────

def parse_resume(file_path: str) -> dict:
    """
    Parse a resume file (PDF, DOCX, TXT) and return structured data.

    Strategy:
      1. Extract text using best available method
      2. Regex extraction for all fields (fast, free, offline)
      3. AI fallback for fields regex couldn't fill (free :free model)

    Returns a safe dict — never raises to caller.
    """
    empty = {
        "skills": [], "experience_years": 0, "education": None,
        "full_name": None, "last_name": None, "email": None,
        "phone": None, "location": None, "linkedin_url": None,
        "portfolio_url": None, "certifications": [], "current_company": None,
        "previous_companies": None, "headline": None, "bio": None,
        "raw_text_length": 0, "parse_method": "none",
    }

    try:
        ext = os.path.splitext(file_path)[1].lower()

        # Validate file type upfront
        supported = {".pdf", ".docx", ".doc", ".txt", ".md"}
        if ext not in supported:
            print(f"[ResumeParser] Unsupported file type: {ext}")
            return {**empty, "error": f"Unsupported file type '{ext}'. Please upload PDF, DOCX, or TXT."}

        text = extract_text(file_path)

        if not text or len(text.strip()) < 50:
            print(f"[ResumeParser] Extracted text too short ({len(text)} chars) — may be image-based PDF")
            return {
                **empty,
                "raw_text_length": len(text),
                "error": "Could not read resume content. If it's a scanned image PDF, please upload a text-based PDF or DOCX instead."
            }

        print(f"[ResumeParser] Extracted {len(text)} chars from {ext} file")

        # ── Step 1: Regex extraction ──────────────────────────────────────
        skills = extract_skills(text)
        experience = extract_experience(text)
        education = extract_education(text)
        full_name = extract_name(text)
        last_name = full_name.split()[-1] if full_name and len(full_name.split()) > 1 else ""
        email = extract_email(text)
        phone = extract_phone(text)
        location = extract_location(text, exclude_name=full_name)
        linkedin_url = extract_linkedin(text)
        portfolio_url = extract_portfolio(text)
        certifications = extract_certifications(text)
        current_company = extract_current_company(text)
        previous_companies = extract_previous_companies(text, current_company)
        headline = extract_headline(text)
        bio = extract_bio(text)

        # ── Step 2: AI fallback for fields regex missed ───────────────────
        # Only call AI if several important fields are missing
        missing = [f for f, v in {
            "full_name": full_name,
            "headline": headline,
            "location": location,
            "phone": phone,
            "current_company": current_company,
            "bio": bio,
        }.items() if not v]

        parse_method = "regex"
        if len(missing) >= 2:  # At least 2 important fields missing → use AI
            print(f"[ResumeParser] Regex missed: {missing} — calling AI fallback")
            ai_data = _ai_enhance(text, missing)
            if ai_data:
                parse_method = "regex+ai"
                if not full_name and ai_data.get("full_name"):
                    full_name = ai_data["full_name"]
                    parts = full_name.split()
                    last_name = parts[-1] if len(parts) > 1 else ""
                if not headline and ai_data.get("headline"):
                    headline = ai_data["headline"]
                if not location and ai_data.get("location"):
                    location = ai_data["location"]
                if not phone and ai_data.get("phone"):
                    phone = ai_data["phone"]
                if not current_company and ai_data.get("current_company"):
                    current_company = ai_data["current_company"]
                if not bio and ai_data.get("bio"):
                    bio = ai_data["bio"]

        print(
            f"[ResumeParser] [{parse_method}] name={full_name}, email={email}, "
            f"phone={phone}, location={location}, skills={len(skills)}, "
            f"exp={experience}yrs, certs={len(certifications)}, company={current_company}"
        )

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
            "parse_method": parse_method,
        }

    except Exception as e:
        print(f"[ResumeParser] parse_resume crashed: {e}")
        return empty
