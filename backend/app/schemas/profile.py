from __future__ import annotations
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Union
from datetime import datetime
from uuid import UUID
from app.models import AppRole

class BaseProfileOut(BaseModel):
    id: UUID
    user_id: UUID
    full_name: str
    last_name: str = ""
    headline: Optional[str] = None
    avatar_url: Optional[str] = None
    location: Optional[str] = None
    skills: List[str] = Field(default_factory=list)
    bio: Optional[str] = None
    mobile: Optional[str] = None
    mobile_number: Optional[str] = None
    linkedin_url: Optional[str] = None
    portfolio_url: Optional[str] = None
    resume_url: Optional[str] = None
    resume_name: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class StudentProfileOut(BaseProfileOut):
    institution: Optional[str] = None
    course: Optional[str] = None
    specialization: Optional[str] = None
    year_of_study: Optional[str] = None
    expected_graduation: Optional[str] = None
    cgpa: Optional[float] = None
    tenth_percentage: Optional[float] = None
    twelfth_percentage: Optional[float] = None
    looking_for_internship: bool = False
    preferred_locations: List[str] = Field(default_factory=list)
    certifications: List[str] = Field(default_factory=list)
    projects: Optional[str] = None
    achievements: Optional[str] = None

class JobSeekerProfileOut(BaseProfileOut):
    experience_years: int = 0
    is_fresher: bool = False
    relevant_experience: Optional[float] = None
    current_company: Optional[str] = None
    previous_companies: Optional[str] = None
    current_ctc: Optional[float] = None
    expected_ctc: Optional[float] = None
    notice_period: Optional[str] = None
    is_currently_working: bool = True
    preferred_roles: List[str] = Field(default_factory=list)

class HRProfileOut(BaseProfileOut):
    company_id: Optional[UUID] = None
    department: Optional[str] = None
    job_role: Optional[str] = None
    is_primary_contact: bool = False
    verified_hr: bool = False

# For backward compatibility and generic responses
class ProfileOut(BaseModel):
    id: UUID
    full_name: str
    last_name: str = ""
    headline: Optional[str] = None
    avatar_url: Optional[str] = None
    location: Optional[str] = None
    skills: List[str] = Field(default_factory=list)
    bio: Optional[str] = None
    mobile: Optional[str] = None
    mobile_number: Optional[str] = None
    # Include major fields from all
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
    
    # Job seeker fields
    current_company: Optional[str] = None
    previous_companies: Optional[str] = None
    experience_years: Optional[float] = None
    relevant_experience: Optional[float] = None
    current_ctc: Optional[float] = None
    expected_ctc: Optional[float] = None
    notice_period: Optional[str] = None
    is_currently_working: bool = True
    company_id: Optional[UUID] = None
    resume_url: Optional[str] = None
    resume_name: Optional[str] = None
    education: Optional[str] = None
    highest_education: Optional[str] = None
    
    # Additional form fields for jobseeker
    has_form_16: bool = False
    has_pf: bool = False
    has_career_gaps: bool = False
    pan_number: Optional[str] = None
    overlaps: Optional[str] = None
    
    # HR fields
    department: Optional[str] = None
    job_role: Optional[str] = None
    
    class Config:
        from_attributes = True

class ResumeOut(BaseModel):
    id: UUID
    user_id: UUID
    file_url: str
    file_name: str
    parsed_skills: List[str] = []
    parser_status: str
    created_at: datetime

    class Config:
        from_attributes = True

class CandidateProfileOut(BaseModel):
    id: UUID
    user_id: UUID
    candidate_type: str
    resume_id: Optional[UUID] = None
    education: List[dict] = []
    experience: List[dict] = []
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

    class Config:
        from_attributes = True

class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    last_name: Optional[str] = None
    headline: Optional[str] = None
    location: Optional[str] = None
    bio: Optional[str] = None
    skills: Optional[List[str]] = None
    avatar_url: Optional[str] = None
    mobile: Optional[str] = None
    linkedin_url: Optional[str] = None
    portfolio_url: Optional[str] = None
    
    # Student specific
    institution: Optional[str] = None
    course: Optional[str] = None
    specialization: Optional[str] = None
    year_of_study: Optional[str] = None
    expected_graduation: Optional[str] = None
    cgpa: Optional[float] = None
    tenth_percentage: Optional[float] = None
    twelfth_percentage: Optional[float] = None
    looking_for_internship: Optional[bool] = None
    preferred_locations: Optional[List[str]] = None
    certifications: Optional[List[str]] = None
    projects: Optional[str] = None
    achievements: Optional[str] = None
    diploma_percentage: Optional[float] = None
    internship_type: Optional[str] = None
    preferred_duration: Optional[str] = None
    preferred_domains: Optional[List[str]] = None
    willing_to_relocate: Optional[bool] = None
    remote_preferred: Optional[bool] = None
    available_from: Optional[str] = None
    hours_per_week: Optional[str] = None

    
    # Job seeker specific
    experience_years: Optional[float] = None  # float supports 3.5 yrs etc.
    education: Optional[str] = None           # legacy flat field
    highest_education: Optional[str] = None   # dropdown value from form
    is_fresher: Optional[bool] = None
    relevant_experience: Optional[float] = None
    current_company: Optional[str] = None
    previous_companies: Optional[str] = None
    current_ctc: Optional[float] = None
    expected_ctc: Optional[float] = None
    notice_period: Optional[str] = None
    is_currently_working: Optional[bool] = None
    mobile_number: Optional[str] = None       # form field (alias for mobile)
    has_form_16: Optional[bool] = None
    has_pf: Optional[bool] = None
    has_career_gaps: Optional[bool] = None
    pan_number: Optional[str] = None
    overlaps: Optional[str] = None
    
    # HR specific
    department: Optional[str] = None
    job_role: Optional[str] = None

class CandidateProfileUpdate(BaseModel):
    candidate_type: Optional[str] = None
    resume_id: Optional[UUID] = None
    education: Optional[List[dict]] = None
    experience: Optional[List[dict]] = None
    projects_list: Optional[List[dict]] = None
    certifications: Optional[List[dict]] = None
    preferred_roles: Optional[List[str]] = None
    preferred_locations: Optional[List[str]] = None
    expected_salary_min: Optional[int] = None
    expected_salary_max: Optional[int] = None
    expected_salary_currency: Optional[str] = None
    notice_period_days: Optional[int] = None
    availability: Optional[str] = None
    employment_status: Optional[str] = None
    completion_basic: Optional[int] = None
    completion_education: Optional[int] = None
    completion_experience: Optional[int] = None
    completion_skills: Optional[int] = None
    completion_documents: Optional[int] = None
