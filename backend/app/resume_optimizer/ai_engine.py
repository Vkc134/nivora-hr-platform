import os
import json
import requests
from typing import Dict, Any

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "")
OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"

PROMPT_TEMPLATE = """
As a professional Career Coach and Resume Expert, analyze the following Resume against the Job Description (JD).

Resume:
{resume_text}

Job Description:
{job_description}

You must return your response in TWO parts separated by the delimiter "---OPTIMIZED_RESUME---".

Part 1: A valid JSON block containing the scores and analysis.
Part 2: The full, complete Markdown text of the optimized resume.

CRITICAL: In the JSON, you MUST provide at least 3-5 specific suggestions in the "suggestions" array. Each suggestion must have "section", "issue", and "fix" fields.

JSON Structure:
```json
{{
  "candidate_name": "Full Name Extracted from Resume (or 'Unknown')",
  "match_score": integer (0 to 100),
  "missing_skills": ["skill1", "skill2"],
  "matched_skills": ["skill1", "skill2"],
  "suggestions": [
     {{"section": "Summary", "issue": "Brief problem", "fix": "Specific improvement"}},
     {{"section": "Experience", "issue": "Brief problem", "fix": "Specific improvement"}}
  ],
  "rewritten_bullet_points": ["improved bullet 1", "improved bullet 2"]
}}
```

---OPTIMIZED_RESUME---
Full updated resume in Markdown here...
"""

def analyze_resume_jd(resume_text: str, jd_text: str) -> Dict[str, Any]:
    api_key = os.getenv("OPENROUTER_API_KEY", "")
    if not api_key:
        print("Warning: OPENROUTER_API_KEY not found in environment.")
        return {
            "match_score": 0,
            "missing_skills": ["API Key Missing"],
            "matched_skills": [],
            "suggestions": [],
            "rewritten_bullet_points": [],
            "optimized_resume": resume_text
        }

    prompt = PROMPT_TEMPLATE.format(resume_text=resume_text, job_description=jd_text)

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "HTTP-Referer": "https://careercompass.ai",
        "X-Title": "Nexzibyte"
    }

    model_id = os.getenv("PRIMARY_AI_MODEL", "google/gemini-2.5-flash:free")
    
    payload = {
        "model": model_id,
        "messages": [
            {"role": "user", "content": prompt}
        ]
        # Remove response_format for broader compatibility
    }

    try:
        print("Calling OpenRouter with payload...")
        response = requests.post(OPENROUTER_URL, headers=headers, json=payload, timeout=60)
        
        if response.status_code != 200:
            print(f"OpenRouter Error: status {response.status_code}, content: {response.text}")
            response.raise_for_status()

        data = response.json()
        
        if "choices" not in data or not data["choices"]:
            print(f"Invalid OpenRouter response: {data}")
            raise ValueError("No choices returned from OpenRouter")

        content_str = data["choices"][0]["message"]["content"].strip()
        print(f"Received AI Content (first 100 chars): {content_str[:100]}...")
        
        # 1. Identify JSON part vs Markdown part
        json_part = ""
        markdown_part = ""
        
        if "---OPTIMIZED_RESUME---" in content_str:
            parts = content_str.split("---OPTIMIZED_RESUME---")
            json_part = parts[0].strip()
            markdown_part = parts[1].strip() if len(parts) > 1 else ""
        elif "```json" in content_str:
            # Look for the end of the JSON block
            json_match = content_str.split("```json")[1].split("```")
            json_part = json_match[0].strip()
            markdown_part = "```".join(json_match[1:]).strip()
        elif "###" in content_str:
            # Fallback split on the first header
            parts = content_str.split("###")
            json_part = parts[0].strip()
            markdown_part = "###" + "###".join(parts[1:]).strip()
        else:
            json_part = content_str
            markdown_part = ""

        # Remove any lingering backticks from json_part if it wasn't split by them
        if "```" in json_part:
             json_part = json_part.split("```")[-1].strip()
        if json_part.startswith("json"):
             json_part = json_part[4:].strip()

        try:
            result = json.loads(json_part)
        except json.JSONDecodeError:
            # Extremely loose recovery for broken JSON
            import re
            match_score_match = re.search(r'["\']?match_score["\']?:\s*(\d+)', json_part)
            result = {
                "match_score": int(match_score_match.group(1)) if match_score_match else 0,
                "missing_skills": [],
                "matched_skills": [],
                "suggestions": [],
                "rewritten_bullet_points": []
            }
        
        # Inject the markdown part
        result["optimized_resume"] = markdown_part if markdown_part else resume_text
        
        # SELF-HEALING: If AI skipped JSON fields, try to extract them from the Markdown!
        import re
        opt_res = result.get("optimized_resume", "")
        if isinstance(opt_res, str) and not result.get("matched_skills") and "### **Skills**" in opt_res:
            # Extract skills between headers
            skills_section = opt_res.split("### **Skills**")[1].split("###")[0]
            detected = re.findall(r'[*•]\s*([^\n:]+)', skills_section)
            if not detected:
                detected = [s.strip() for s in re.split(r'[,|]', skills_section) if len(s.strip()) > 2]
            result["matched_skills"] = list(detected)[:15]

        # RE-CALCULATE SCORE: If score is 0 or seems arbitrary, use a more data-driven heuristic
        # (True integration with match_engine happens in service.py, but this is a fallback)
        if result.get("match_score", 0) == 0:
            skills_match = len(result.get("matched_skills", []))
            if skills_match > 10:
                result["match_score"] = 85
            elif skills_match > 5:
                result["match_score"] = 65
            elif skills_match > 0:
                result["match_score"] = 45
            else:
                result["match_score"] = 20
            
        # Extract candidate name if missing or unknown
        if not result.get("candidate_name") or result["candidate_name"] == "Unknown":
            # Heuristic: the first non-empty line of the original resume is usually the name
            name_lines = [l.strip() for l in resume_text.split("\n") if l.strip()]
            if name_lines:
                result["candidate_name"] = name_lines[0]
        
        print(f"Succesfully parsed AI result. Score: {result.get('match_score')}, Name: {result.get('candidate_name')}")
        return result
    except Exception as e:
        print(f"OpenRouter API error (exception): {e}")
        return {
            "match_score": 0,
            "missing_skills": [f"Error: {str(e)}"],
            "matched_skills": [],
            "suggestions": [],
            "rewritten_bullet_points": [],
            "optimized_resume": resume_text
        }

def generate_cover_letter_ai(resume_text: str, jd_text: str) -> str:
    """Generate a cohesive, tailored cover letter using AI."""
    api_key = os.getenv("OPENROUTER_API_KEY", "")
    if not api_key:
        return "Please configure OPENROUTER_API_KEY to generate AI cover letters."

    prompt = f"""
    Write a professional and highly targeted cover letter using the following flow:
    1. Identify Candidate Strengths from the Resume.
    2. Identify Company Requirements from the Job Description (JD).
    3. Combined Flow: Create a letter that maps those specific strengths to the company requirements.
    
    Structure:
    - Formal greeting.
    - Intro: Enthusiastic application for the specific role.
    - Body 1: Directly map a major technical achievement or skill from the resume to a core requirement in the JD.
    - Body 2: Mention a secondary skill (e.g., API, collaboration) that fits the JD.
    - Closing: Professional sign-off.
    
    Resume:
    {resume_text}
    
    Job Description:
    {jd_text}
    
    Tone: Professional, simple, and direct. 
    Length: Strict maximum of 200 words.
    Return ONLY the cover letter text.
    """

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "HTTP-Referer": "https://careercompass.ai"
    }

    model_id = os.getenv("PRIMARY_AI_MODEL", "google/gemini-2.5-flash:free")

    payload = {
        "model": model_id,
        "max_tokens": 8192,
        "messages": [
            {"role": "user", "content": prompt}
        ]
    }

    try:
        response = requests.post(OPENROUTER_URL, headers=headers, json=payload, timeout=60)
        if response.status_code != 200:
            return f"Error from AI service: {response.text}"
        
        data = response.json()
        return data["choices"][0]["message"]["content"].strip()
    except Exception as e:
        return f"Failed to generate cover letter: {str(e)}"
