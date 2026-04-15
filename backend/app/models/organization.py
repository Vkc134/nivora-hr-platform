from datetime import datetime
from typing import Optional, List
from uuid import UUID, uuid4
from beanie import Document, Link, PydanticObjectId
from pydantic import Field, EmailStr
from enum import Enum
import enum

class Company(Document):
    id: UUID = Field(default_factory=uuid4)
    name: str
    logo_url: Optional[str] = None
    description: Optional[str] = None
    location: Optional[str] = None
    created_by: Optional[UUID] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "companies"


class OrganizationUser(Document):
    id: UUID = Field(default_factory=uuid4)
    organization_id: UUID
    company_id: Optional[UUID] = None
    user_id: UUID
    role: str
    company_role: str = "recruiter"
    permissions: List[str] = []
    status: str = "active"
    joined_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "organization_users"