from __future__ import annotations
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID
from app.models import AppRole

class InterviewOut(BaseModel):
    id: UUID
    application_id: UUID
    interview_date: datetime
    interviewer_name: str
    feedback: Optional[str] = None
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

class InterviewFeedbackCreate(BaseModel):
    interview_id: UUID
    rating: int
    recommendation: Optional[str] = None
    strengths: List[str] = []
    concerns: List[str] = []
    notes: Optional[str] = None

class InterviewFeedbackOut(BaseModel):
    id: UUID
    interview_id: UUID
    reviewer_user_id: UUID
    rating: int
    recommendation: Optional[str] = None
    strengths: List[str] = []
    concerns: List[str] = []
    notes: Optional[str] = None
    submitted_at: datetime

    class Config:
        from_attributes = True

class CandidateAvailabilityCreate(BaseModel):
    application_id: UUID
    slots: List[str]
    timezone: str = "UTC"

class CandidateAvailabilityOut(BaseModel):
    id: UUID
    candidate_user_id: UUID
    application_id: UUID
    slots: List[str]
    timezone: str
    status: str

    class Config:
        from_attributes = True


class InterviewSlotCreate(BaseModel):
    application_id: UUID
    start_time: datetime
    end_time: datetime
    meeting_link: Optional[str] = None
    feedback_scorecard: Optional[dict] = None


class InterviewSlotOut(BaseModel):
    id: UUID
    application_id: UUID
    interviewer_id: UUID
    start_time: datetime
    end_time: datetime
    meeting_link: Optional[str] = None
    status: str
    feedback_scorecard: Optional[dict] = None
    created_at: datetime
    reschedule_requested: bool = False
    reschedule_requested_by: Optional[UUID] = None
    reschedule_reason: Optional[str] = None
    reschedule_requested_at: Optional[datetime] = None
    original_start_time: Optional[datetime] = None
    original_end_time: Optional[datetime] = None

    class Config:
        from_attributes = True


class RescheduleRequest(BaseModel):
    new_start_time: datetime
    new_end_time: datetime
    reason: Optional[str] = None
    meeting_link: Optional[str] = None


class RescheduleOut(BaseModel):
    slot_id: UUID
    reschedule_requested: bool
    reschedule_requested_by: UUID
    reschedule_reason: Optional[str]
    new_start_time: datetime
    new_end_time: datetime
    message: str    