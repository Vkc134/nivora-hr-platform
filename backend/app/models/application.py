from datetime import datetime
from typing import Optional, List
from uuid import UUID, uuid4
from beanie import Document, Link, PydanticObjectId
from pydantic import Field, EmailStr
from enum import Enum
import enum

class Application(Document):
    id: UUID = Field(default_factory=uuid4)
    job_id: UUID
    user_id: UUID
    status: str = "new"
    cover_letter: Optional[str] = None
    resume_url: Optional[str] = None
    match_score: Optional[int] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    # Masked Access System Fields
    resume_requested_by_hr: bool = False
    resume_unlocked_by_admin: bool = False
    contact_unlocked: bool = False
    unlock_requested_at: Optional[datetime] = None
    # Audit — who requested the resume unlock (HR user id). Optional for backward compat.
    requested_by_hr_id: Optional[UUID] = None

    class Settings:
        name = "applications"


class ApplicationNote(Document):
    id: UUID = Field(default_factory=uuid4)
    application_id: UUID
    note: str
    added_by: UUID
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "application_notes"


class ApplicationStageHistory(Document):
    id: UUID = Field(default_factory=uuid4)
    application_id: UUID
    from_stage: str
    to_stage: str
    changed_by_user_id: UUID
    changed_by_role: Optional[str] = None
    reason: Optional[str] = None
    notes: Optional[str] = None
    visible_to_candidate: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "application_stage_history"
