from datetime import datetime
from typing import Optional, List
from uuid import UUID, uuid4
from beanie import Document, Link, PydanticObjectId
from pydantic import Field, EmailStr
from enum import Enum
import enum

class AuditLog(Document):
    id: UUID = Field(default_factory=uuid4)
    user_id: UUID
    action_type: str
    entity_type: str
    entity_id: UUID
    ip_address: Optional[str] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "audit_logs"


