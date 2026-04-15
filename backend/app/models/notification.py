from datetime import datetime
from typing import Optional, List
from uuid import UUID, uuid4
from beanie import Document, Link, PydanticObjectId
from pydantic import Field, EmailStr
from enum import Enum
import enum

class NotificationType(str, Enum):
    transactional = "transactional"
    workflow = "workflow"
    engagement = "engagement"
    marketing = "marketing"


class Notification(Document):
    id: UUID = Field(default_factory=uuid4)
    user_id: UUID
    title: str
    message: str
    type: NotificationType
    read_status: bool = False
    action_url: Optional[str] = None # Deep link
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "notifications"


class NotificationPreference(Document):
    user_id: UUID
    email_enabled: bool = True
    push_enabled: bool = True
    marketing_enabled: bool = False
    webinar_alerts: bool = True
    job_match_alerts: bool = True
    min_match_score: int = 75 # User threshold for AI match alerts
    
    class Settings:
        name = "notification_preferences"


class NotificationLog(Document):
    id: UUID = Field(default_factory=uuid4)
    user_id: UUID
    type: str # e.g. "account_verification", "job_match"
    channel: str # email, push, sms
    status: str # sent, failed
    error_message: Optional[str] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "notification_logs"


