from __future__ import annotations
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID
from app.models import AppRole

class NotificationOut(BaseModel):
    id: UUID
    title: str
    message: str
    type: str # transactional, workflow, engagement, marketing
    read_status: bool
    action_url: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class NotificationPreferenceOut(BaseModel):
    user_id: UUID
    email_enabled: bool
    push_enabled: bool
    marketing_enabled: bool
    webinar_alerts: bool
    job_match_alerts: bool
    min_match_score: int

    class Config:
        from_attributes = True


class NotificationPreferenceUpdate(BaseModel):
    email_enabled: Optional[bool] = None
    push_enabled: Optional[bool] = None
    marketing_enabled: Optional[bool] = None
    webinar_alerts: Optional[bool] = None
    job_match_alerts: Optional[bool] = None
    min_match_score: Optional[int] = None


# CMS Schemas

