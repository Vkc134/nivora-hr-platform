from pydantic import BaseModel, Field
from typing import List, Optional
from uuid import UUID
from datetime import datetime
from app.schemas import JobOut, UserOut


class MaskedApplicationOut(BaseModel):
    id: UUID
    job_id: UUID
    user_id: UUID
    status: str
    match_score: Optional[int] = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)
    cover_letter: Optional[str] = None
    colleague_already_unlocked: bool = False
    colleague_job_title: Optional[str] = None

    # Access Control Fields - Made robust for legacy data
    resume_requested_by_hr: bool = False
    resume_unlocked_by_admin: bool = False
    contact_unlocked: bool = False
    unlock_requested_at: Optional[datetime] = None

    # Masked/Conditional Fields (PII) - Made optional for robustness
    candidate_name: Optional[str] = "Candidate"
    candidate_email: Optional[str] = "Hidden"
    candidate_phone: Optional[str] = "Hidden"
    resume_url: Optional[str] = None

    # Profile fields for HR evaluation (non-PII)
    skills: List[str] = []
    experience_years: int = 0
    education: Optional[str] = None
    current_company: Optional[str] = None
    notice_period: Optional[str] = None
    current_ctc: Optional[float] = None
    expected_ctc: Optional[float] = None

    # Related Data
    job: Optional[JobOut] = None

    class Config:
        from_attributes = True


class MaskedCandidateDetailOut(BaseModel):
    """Full masked candidate profile for the detail panel."""
    id: UUID  # application id
    job_id: UUID
    user_id: UUID
    status: str
    match_score: Optional[int] = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)
    cover_letter: Optional[str] = None

    # Access Control
    resume_requested_by_hr: bool = False
    resume_unlocked_by_admin: bool = False
    contact_unlocked: bool = False
    unlock_requested_at: Optional[datetime] = None

    # Masked PII
    candidate_name: Optional[str] = "Candidate"
    candidate_email: Optional[str] = "Hidden"
    candidate_phone: Optional[str] = "Hidden"
    resume_url: Optional[str] = None

    # Profile Data (non-PII, safe for HR)
    skills: List[str] = []
    experience_years: int = 0
    education: Optional[str] = None
    headline: Optional[str] = None
    location: Optional[str] = None
    bio: Optional[str] = None
    certifications: List[str] = []
    projects: Optional[str] = None

    # Compensation & Employment
    is_fresher: bool = False
    current_company: Optional[str] = None
    previous_companies: Optional[str] = None
    relevant_experience: Optional[float] = None
    current_ctc: Optional[float] = None
    expected_ctc: Optional[float] = None
    notice_period: Optional[str] = None
    is_currently_working: bool = True

    # Job info
    job: Optional[JobOut] = None

    class Config:
        from_attributes = True


class AdminAuditRequest(BaseModel):
    """Rich admin-only audit view of a pending resume unlock request."""
    application_id: UUID

    # Masked candidate label (same label HR sees — UI consistency)
    masked_candidate_name: str

    # Real PII — Admin eyes only
    candidate_full_name: Optional[str] = None
    candidate_email: Optional[str] = None

    # HR requester info
    hr_requester_name: Optional[str] = None
    hr_requester_email: Optional[str] = None

    # Job & timing
    job_title: str
    unlock_requested_at: Optional[datetime] = None

    # Application stage + unlock status
    status: str
    resume_unlocked_by_admin: bool = False


# Backward-compat alias so any existing import of AdminAccessRequest still works
AdminAccessRequest = AdminAuditRequest
