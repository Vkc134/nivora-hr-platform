from __future__ import annotations
from pydantic import BaseModel, Field
from typing import Optional, List, TYPE_CHECKING
from datetime import datetime
from uuid import UUID
from app.models import AppRole

if TYPE_CHECKING:
    from .job import JobOut
    from .user import UserOut

class ApplicationCreate(BaseModel):
    job_id: UUID
    cover_letter: Optional[str] = None
    resume_url: Optional[str] = None



class ApplicationUpdate(BaseModel):
    status: Optional[str] = None



class ApplicationOut(BaseModel):
    id: UUID
    job_id: UUID
    user_id: UUID
    status: str
    cover_letter: Optional[str] = None
    resume_url: Optional[str] = None
    match_score: Optional[int] = None
    created_at: datetime
    job: Optional[JobOut] = None
    user: Optional[UserOut] = None

    class Config:
        from_attributes = True


class ApplicationStageHistoryOut(BaseModel):
    id: UUID
    application_id: UUID
    from_stage: str
    to_stage: str
    changed_by_user_id: UUID
    changed_by_role: Optional[str] = None
    reason: Optional[str] = None
    notes: Optional[str] = None
    visible_to_candidate: bool
    created_at: datetime

    class Config:
        from_attributes = True


# Webinar

