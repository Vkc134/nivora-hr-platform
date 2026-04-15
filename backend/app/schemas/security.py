from __future__ import annotations
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID
from app.models import AppRole

class LoginAttemptOut(BaseModel):
    id: UUID
    email: str
    ip_address: str
    success_flag: bool
    timestamp: datetime

    class Config:
        from_attributes = True


class AuditLogOut(BaseModel):
    id: UUID
    user_id: UUID
    action_type: str
    entity_type: str
    timestamp: datetime

    class Config:
        from_attributes = True


class SecuritySummary(BaseModel):
    total_login_attempts: int
    failed_logins: int
    successful_logins: int
    unique_ips_last_24h: int

# Analytics Schemas

