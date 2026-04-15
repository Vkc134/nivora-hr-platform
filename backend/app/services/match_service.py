from typing import List, Optional, Union
from app.models import Profile, Job

def calculate_match(profile: Union[Profile, dict], job: Job) -> int:
    """
    Calculates a match score (0-100) between a user profile and a job description.
    Supports both Profile Beanie documents and raw dictionaries (for temporary uploads).
    
    1) Skills (60%)
    2) Experience (25%)
    3) Location (10%)
    4) Salary (5%)
    """
    # Convert profile to dict-like access if it's an object, or use as is if it's a dict
    def get_val(obj, key, default=None):
        if isinstance(obj, dict):
            return obj.get(key, default)
        return getattr(obj, key, default)

    score = 0.0
    
    # --- 1) Skills (60%) ---
    if job.skills:
        job_skills = [s.lower() for s in job.skills]
        profile_skills = [s.lower() for s in (get_val(profile, "skills") or [])]
        
        matched_skills = 0
        for skill in job_skills:
            if any(skill in p_skill or p_skill in skill for p_skill in profile_skills):
                matched_skills += 1
        
        skill_score = (matched_skills / len(job_skills)) * 60
        score += skill_score

    # --- 2) Experience (25%) ---
    profile_exp = get_val(profile, "experience_years") or 0
    # Full match if within or above min
    if profile_exp >= job.experience_min:
        score += 25
    # Partial match if slightly below (within 1 year)
    elif profile_exp >= (job.experience_min - 1):
        score += 15
    elif profile_exp > 0:
        score += 5

    # --- 3) Location (10%) ---
    job_loc = (job.location or "").lower()
    prof_loc = (get_val(profile, "location") or "").lower()
    
    if "remote" in job_loc:
        if get_val(profile, "remote_preferred") or "remote" in prof_loc:
            score += 10
        else:
            score += 7
    elif job_loc in prof_loc or prof_loc in job_loc:
        score += 10
    elif get_val(profile, "willing_to_relocate"):
        score += 5

    # --- 4) Salary (5%) ---
    # Expected CTC vs Job range
    profile_expected_ctc = get_val(profile, "expected_ctc")
    if profile_expected_ctc and job.salary_max:
        if profile_expected_ctc <= job.salary_max:
            score += 5
        elif profile_expected_ctc <= (job.salary_max * 1.1): # 10% buffer
            score += 2

    return round(score)
