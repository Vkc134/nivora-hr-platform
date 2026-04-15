from __future__ import annotations
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID
from app.models import AppRole

class CompanyCreate(BaseModel):
    name: str
    description: Optional[str] = None
    location: Optional[str] = None
    logo_url: Optional[str] = None

class CompanyUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    location: Optional[str] = None
    logo_url: Optional[str] = None

class CompanyOut(BaseModel):
    id: UUID
    name: str
    logo_url: Optional[str] = None
    description: Optional[str] = None
    location: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class OrganizationUserOut(BaseModel):
    id: UUID
    organization_id: UUID
    user_id: UUID
    role: str
    permissions: List[str]
    status: str

    class Config:
        from_attributes = True
