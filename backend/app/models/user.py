from datetime import datetime
from typing import Optional, List
from uuid import UUID, uuid4
from beanie import Document, Link, PydanticObjectId
from pydantic import Field, EmailStr
from enum import Enum
import enum

from .auth import AppRole

class User(Document):
    id: UUID = Field(default_factory=uuid4)
    email: EmailStr
    hashed_password: Optional[str] = None
    role: AppRole = AppRole.jobseeker
    is_approved: bool = True
    email_verified: bool = False
    company_id: Optional[UUID] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    
    # External Auth
    google_id: Optional[str] = None
    
    # Password Reset
    reset_token: Optional[str] = None
    reset_token_expires: Optional[datetime] = None
    
    # GDPR & Consent
    marketing_consent_timestamp: Optional[datetime] = None
    
    class Settings:
        name = "users"


class LoginAttempt(Document):
    id: UUID = Field(default_factory=uuid4)
    user_id: Optional[UUID] = None
    email: str
    ip_address: str
    success_flag: bool
    timestamp: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "login_attempts"


class ApiKey(Document):
    id: UUID = Field(default_factory=uuid4)
    key_name: str
    key_hash: str
    permissions: List[str] = []
    created_by: UUID
    active_flag: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "api_keys"


