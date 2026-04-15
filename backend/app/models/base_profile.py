from datetime import datetime
from typing import Optional, List
from uuid import UUID, uuid4
from beanie import Document
from pydantic import Field

class BaseProfile(Document):
    id: UUID = Field(default_factory=uuid4)
    user_id: UUID  # Reference to User.id
    full_name: str = ""
    last_name: str = ""
    headline: Optional[str] = None
    avatar_url: Optional[str] = None
    location: Optional[str] = None
    skills: List[str] = []
    bio: Optional[str] = None
    mobile: Optional[str] = None
    linkedin_url: Optional[str] = None
    portfolio_url: Optional[str] = None
    resume_url: Optional[str] = None
    resume_name: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
