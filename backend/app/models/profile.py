from datetime import datetime
from typing import Optional, List
from uuid import UUID, uuid4
from beanie import Document
from pydantic import Field

class Profile(Document):
    """Fallback / Legacy model - to be deprecated"""
    id: UUID = Field(default_factory=uuid4)
    user_id: UUID
    full_name: str = ""
    last_name: str = ""
    headline: Optional[str] = None
    avatar_url: Optional[str] = None
    location: Optional[str] = None
    skills: List[str] = []
    experience_years: int = 0
    education: Optional[str] = None
    bio: Optional[str] = None
    resume_url: Optional[str] = None
    resume_name: Optional[str] = None
    linkedin_url: Optional[str] = None
    portfolio_url: Optional[str] = None
    
    # Student specific fields
    mobile: Optional[str] = None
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
    preferred_locations: List[str] = []
    certifications: List[str] = []
    projects: Optional[str] = None
    achievements: Optional[str] = None

    # Job seeker specific fields
    is_fresher: bool = False
    relevant_experience: Optional[float] = None
    current_company: Optional[str] = None
    previous_companies: Optional[str] = None
    current_ctc: Optional[float] = None
    expected_ctc: Optional[float] = None
    notice_period: Optional[str] = None
    is_currently_working: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "profiles"

class Resume(Document):
    id: UUID = Field(default_factory=uuid4)
    user_id: UUID
    file_url: str
    file_name: str
    parsed_text: Optional[str] = None
    parsed_skills: List[str] = []
    parser_status: str = "pending"
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "resumes"

class CandidateProfile(Document):
    id: UUID = Field(default_factory=uuid4)
    user_id: UUID
    candidate_type: str = "fresher"
    resume_id: Optional[UUID] = None
    education: List[dict] = []
    experience: List[dict] = []
    projects_list: List[dict] = []
    certifications: List[dict] = []
    preferred_roles: List[str] = []
    preferred_locations: List[str] = []
    expected_salary_min: Optional[int] = None
    expected_salary_max: Optional[int] = None
    expected_salary_currency: str = "USD"
    notice_period_days: int = 0
    availability: str = "immediate"
    employment_status: str = "unemployed"
    resume_verified: bool = False
    email_verified: bool = False
    phone_verified: bool = False
    completion_basic: int = 0
    completion_education: int = 0
    completion_experience: int = 0
    completion_skills: int = 0
    completion_documents: int = 0

    class Settings:
        name = "candidate_profiles"
