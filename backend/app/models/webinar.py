from datetime import datetime
from typing import Optional, List
from uuid import UUID, uuid4
from beanie import Document, Link, PydanticObjectId
from pydantic import Field, EmailStr
from enum import Enum
import enum

class Webinar(Document):
    id: UUID = Field(default_factory=uuid4)
    title: str
    short_description: str
    full_description: str
    category: str = "AI" # AI, Web Dev, Interview Prep, etc.
    banner_image_url: Optional[str] = None
    thumbnail_url: Optional[str] = None
    video_url: Optional[str] = None
    speaker_name: str
    speaker_designation: Optional[str] = None
    speaker_company: Optional[str] = None
    event_type: str = "live" # live / recorded
    start_datetime: datetime
    end_datetime: datetime
    timezone: str = "UTC"
    registration_deadline: Optional[datetime] = None
    max_capacity: Optional[int] = None
    registered_count: int = 0
    accepted_count: int = 0
    price: float = 0.0 # 0 = free
    meeting_link: Optional[str] = None
    certificate_enabled: bool = False
    status: str = "draft" # draft / published / completed
    created_by: UUID
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "webinars"


class WebinarRegistration(Document):
    id: UUID = Field(default_factory=uuid4)
    webinar_id: UUID
    user_id: UUID
    payment_status: str = "completed"
    attendance_status: str = "scheduled"
    ppt_url: Optional[str] = None
    submission_status: str = "pending" # pending, accepted, rejected
    admin_feedback: Optional[str] = None
    certificate_issued: bool = False
    registered_at: datetime = Field(default_factory=datetime.utcnow)
    submitted_at: Optional[datetime] = None

    class Settings:
        name = "webinar_registrations"


