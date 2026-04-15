from __future__ import annotations
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, TYPE_CHECKING
from datetime import datetime
from uuid import UUID
from app.models import AppRole

if TYPE_CHECKING:
    from .application import ApplicationOut
    from .webinar import WebinarRegistrationOut
    from .job import JobOut
    from .profile import ProfileOut, CandidateProfileOut

class UserOut(BaseModel):
    id: UUID
    email: str
    role: Optional[AppRole] = None
    is_approved: bool = True
    company_id: Optional[UUID] = None
    marketing_consent_timestamp: Optional[datetime] = None
    profile: Optional[ProfileOut] = None
    candidate_profile: Optional[CandidateProfileOut] = None

    class Config:
        from_attributes = True



class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    marketing_enabled: Optional[bool] = None


# Profile

class UserActivityOut(BaseModel):
    # Student / Job Seeker fields
    applications: Optional[List[ApplicationOut]] = Field(default_factory=list)
    webinar_registrations: Optional[List[WebinarRegistrationOut]] = Field(default_factory=list)
    
    # HR specific fields
    posted_jobs: Optional[List[JobOut]] = Field(default_factory=list)
    resume_requests: Optional[List[dict]] = Field(default_factory=list)


# Project (Student Portfolio)