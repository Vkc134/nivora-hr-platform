from __future__ import annotations
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, TYPE_CHECKING
from datetime import datetime
from uuid import UUID
from app.models import AppRole

if TYPE_CHECKING:
    from .organization import CompanyOut

class JobCreate(BaseModel):
    company_id: Optional[UUID] = None
    company_name: Optional[str] = None
    title: str
    department: Optional[str] = None
    location: Optional[str] = None
    type: str = "full-time"
    experience_min: int = 0
    experience_max: int = 5
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    salary_currency: str = "USD"
    skills: list[str] = []
    description: str
    deadline: Optional[datetime] = None
    is_template: bool = False
    status: str = "active"



class JobUpdate(BaseModel):
    title: Optional[str] = None
    company_name: Optional[str] = None
    department: Optional[str] = None
    location: Optional[str] = None
    type: Optional[str] = None
    experience_min: Optional[int] = None
    experience_max: Optional[int] = None
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    salary_currency: Optional[str] = None
    skills: Optional[list[str]] = None
    description: Optional[str] = None
    status: Optional[str] = None
    deadline: Optional[datetime] = None
    is_template: Optional[bool] = None



class JobOut(BaseModel):
    id: UUID
    company_id: Optional[UUID] = Field(default=None)
    company: Optional[CompanyOut] = None
    created_by: Optional[UUID] = Field(default=None)
    title: str
    department: Optional[str] = None
    location: Optional[str] = None
    type: str
    experience_min: int
    experience_max: int
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    salary_currency: str = "USD"
    skills: list[str] = []
    description: str
    status: str
    is_active: bool = True
    company_name: Optional[str] = None
    external_apply_url: Optional[str] = None
    source_type: str = "internal"
    source_name: Optional[str] = None
    is_template: bool
    created_at: datetime
    deadline: Optional[datetime] = None
    applicant_count: int = 0
    ai_match_score: Optional[int] = None
    has_applied: bool = False

    class Config:
        from_attributes = True


# Application

class JobPublicView(BaseModel):
    id: UUID
    title: str
    location: Optional[str] = None
    type: str
    experience_min: int
    experience_max: int
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    salary_currency: str = "USD"
    skills: List[str] = []
    description: str
    company_name: str = "Confidential Employer"
    applicant_count: int = 0
    ai_match_score: Optional[int] = None
    has_applied: bool = False
    source_type: str = "internal"
    created_at: datetime

    class Config:
        from_attributes = True


class ScrapedJobOut(BaseModel):
    id: UUID
    source_name: str
    source_url: str
    title: str
    company_name: str
    location: Optional[str] = None
    import_status: str
    created_at: datetime

    class Config:
        from_attributes = True

