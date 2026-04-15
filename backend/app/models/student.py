from typing import Optional, List
from .base_profile import BaseProfile

class StudentProfile(BaseProfile):
    institution: Optional[str] = None
    course: Optional[str] = None
    specialization: Optional[str] = None
    year_of_study: Optional[str] = None
    expected_graduation: Optional[str] = None
    cgpa: Optional[float] = None
    tenth_percentage: Optional[float] = None
    twelfth_percentage: Optional[float] = None
    diploma_percentage: Optional[float] = None
    looking_for_internship: bool = False
    internship_type: Optional[str] = None
    preferred_duration: Optional[str] = None
    preferred_domains: List[str] = []
    preferred_locations: List[str] = []
    willing_to_relocate: bool = False
    remote_preferred: bool = False
    certifications: List[str] = []
    projects: Optional[str] = None
    achievements: Optional[str] = None
    available_from: Optional[str] = None
    hours_per_week: Optional[str] = None
    mobile_number: Optional[str] = None

    class Settings:
        name = "student_profiles"

