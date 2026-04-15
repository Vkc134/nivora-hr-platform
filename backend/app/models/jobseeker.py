from typing import Optional, List
from .base_profile import BaseProfile

class JobSeekerProfile(BaseProfile):
    experience_years: float = 0.0
    relevant_experience: float = 0.0
    is_fresher: bool = False
    highest_education: Optional[str] = None
    education: Optional[str] = None
    current_company: Optional[str] = None
    previous_companies: Optional[str] = None
    current_ctc: float = 0.0
    expected_ctc: float = 0.0
    notice_period: Optional[str] = None
    is_currently_working: bool = True
    preferred_roles: List[str] = []

    mobile_number: Optional[str] = None
    has_form_16: bool = False
    has_pf: bool = False
    has_career_gaps: bool = False
    pan_number: Optional[str] = None
    overlaps: Optional[str] = None

    class Settings:
        name = "jobseeker_profiles"
