from __future__ import annotations
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID
from app.models import AppRole

class WebinarCreate(BaseModel):
    title: str
    short_description: str
    full_description: str
    category: str = "AI"
    banner_image_url: Optional[str] = None
    thumbnail_url: Optional[str] = None
    video_url: Optional[str] = None
    speaker_name: str
    speaker_designation: Optional[str] = None
    speaker_company: Optional[str] = None
    event_type: str = "live"
    start_datetime: datetime
    end_datetime: datetime
    timezone: str = "UTC"
    registration_deadline: Optional[datetime] = None
    max_capacity: Optional[int] = None
    price: float = 0.0
    meeting_link: Optional[str] = None
    certificate_enabled: bool = False
    status: str = "draft"


class WebinarUpdate(BaseModel):
    title: Optional[str] = None
    short_description: Optional[str] = None
    full_description: Optional[str] = None
    category: Optional[str] = None
    banner_image_url: Optional[str] = None
    thumbnail_url: Optional[str] = None
    video_url: Optional[str] = None
    speaker_name: Optional[str] = None
    speaker_designation: Optional[str] = None
    speaker_company: Optional[str] = None
    event_type: Optional[str] = None
    start_datetime: Optional[datetime] = None
    end_datetime: Optional[datetime] = None
    timezone: Optional[str] = None
    registration_deadline: Optional[datetime] = None
    max_capacity: Optional[int] = None
    price: Optional[float] = None
    meeting_link: Optional[str] = None
    certificate_enabled: Optional[bool] = None
    status: Optional[str] = None


class WebinarOut(BaseModel):
    id: UUID
    title: str
    short_description: str
    full_description: str
    category: str
    banner_image_url: Optional[str] = None
    thumbnail_url: Optional[str] = None
    video_url: Optional[str] = None
    speaker_name: str
    speaker_designation: Optional[str] = None
    speaker_company: Optional[str] = None
    event_type: str
    start_datetime: datetime
    end_datetime: datetime
    timezone: str
    registration_deadline: Optional[datetime] = None
    max_capacity: Optional[int] = None
    registered_count: int
    accepted_count: int
    price: float
    meeting_link: Optional[str] = None
    certificate_enabled: bool
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class WebinarRegistrationOut(BaseModel):
    id: UUID
    webinar_id: UUID
    user_id: UUID
    payment_status: str
    attendance_status: str
    ppt_url: Optional[str] = None
    submission_status: str
    admin_feedback: Optional[str] = None
    certificate_issued: bool
    registered_at: datetime
    submitted_at: Optional[datetime] = None
    webinar: Optional[WebinarOut] = None

    class Config:
        from_attributes = True



class PPTSubmission(BaseModel):
    ppt_url: str

class ReviewSubmission(BaseModel):
    status: str # accepted, rejected
    feedback: Optional[str] = None

class UserDetail(BaseModel):
    full_name: str
    email: EmailStr
    avatar_url: Optional[str] = None

class WebinarAttendeeOut(BaseModel):
    id: UUID
    webinar_id: UUID
    user_id: UUID
    payment_status: str
    attendance_status: str
    ppt_url: Optional[str] = None
    submission_status: str
    admin_feedback: Optional[str] = None
    certificate_issued: bool
    registered_at: datetime
    submitted_at: Optional[datetime] = None
    user_details: Optional[UserDetail] = None

    class Config:
        from_attributes = True
