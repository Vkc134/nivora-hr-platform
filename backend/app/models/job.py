from datetime import datetime
from typing import Optional, List
from uuid import UUID, uuid4
from beanie import Document, Link, PydanticObjectId
from pydantic import Field, EmailStr
from enum import Enum
import enum

class Job(Document):
    id: UUID = Field(default_factory=uuid4)
    company_id: Optional[UUID] = None
    company_name: Optional[str] = None # For scraped jobs
    created_by: Optional[UUID] = None # Optional for system-jobs
    title: str
    department: Optional[str] = None
    location: Optional[str] = None
    type: str = "full-time"
    experience_min: int = 0
    experience_max: int = 5
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    salary_currency: str = "USD"
    skills: List[str] = []
    description: str
    status: str = "active" # active, draft, closed
    is_template: bool = False
    
    # External Scraper Fields
    external_apply_url: Optional[str] = None
    source_type: str = "internal" # internal / external
    source_name: Optional[str] = None # e.g. "LinkedIn", "CloudPyIT Scraper"
    is_active: bool = True
    
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    deadline: Optional[datetime] = None

    class Settings:
        name = "jobs"


class Promotion(Document):
    id: UUID = Field(default_factory=uuid4)
    job_id: UUID
    plan_type: str
    price: float
    payment_status: str = "pending"
    start_date: datetime
    end_date: datetime
    impressions_count: int = 0
    clicks_count: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "job_promotions"


class ScrapedJob(Document):
    id: UUID = Field(default_factory=uuid4)
    source_name: str
    source_url: str
    external_job_id: str
    title: str
    company_name: str
    location: Optional[str] = None
    description: str
    normalized_data: Optional[str] = None
    dedupe_hash: Optional[str] = None
    import_status: str = "pending"
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "scraped_jobs"
