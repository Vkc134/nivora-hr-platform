from datetime import datetime
from typing import Optional, List
from uuid import UUID, uuid4
from beanie import Document, Link, PydanticObjectId
from pydantic import Field, EmailStr
from enum import Enum
import enum

class Interview(Document):
    id: UUID = Field(default_factory=uuid4)
    application_id: UUID
    interview_date: datetime
    interviewer_name: str
    feedback: Optional[str] = None
    status: str = "scheduled"
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "interviews"


class InterviewFeedback(Document):
    id: UUID = Field(default_factory=uuid4)
    interview_id: UUID
    reviewer_user_id: UUID
    rating: int
    recommendation: Optional[str] = None
    strengths: List[str] = []
    concerns: List[str] = []
    notes: Optional[str] = None
    submitted_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "interview_feedback"


class CandidateAvailability(Document):
    id: UUID = Field(default_factory=uuid4)
    candidate_user_id: UUID
    application_id: UUID
    slots: List[str] = []
    timezone: str = "UTC"
    status: str = "pending"

    class Settings:
        name = "candidate_availability"


class InterviewSlot(Document):
    id: UUID = Field(default_factory=uuid4)
    application_id: UUID
    interviewer_id: UUID
    start_time: datetime
    end_time: datetime
    meeting_link: Optional[str] = None
    status: str = "available" # available, scheduled, completed, cancelled
    feedback_scorecard: Optional[dict] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    # Reschedule fields
    reschedule_requested: bool = False
    reschedule_requested_by: Optional[UUID] = None
    reschedule_reason: Optional[str] = None
    reschedule_requested_at: Optional[datetime] = None
    original_start_time: Optional[datetime] = None
    original_end_time: Optional[datetime] = None

    class Settings:
        name = "interview_slots"