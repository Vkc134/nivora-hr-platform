from datetime import datetime
from typing import Optional, List, Dict, Any
from uuid import UUID, uuid4
from beanie import Document
from pydantic import Field

class ResumeVersion(Dict[str, Any]):
    version_id: UUID = Field(default_factory=uuid4)
    resume_content: str
    changes_made: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

class ResumeOptimizerSession(Document):
    id: UUID = Field(default_factory=uuid4)
    user_id: UUID
    candidate_name: Optional[str] = None
    resume_original: str
    job_description: str
    match_score: int
    projected_score: int = 0
    missing_skills: List[str] = []
    matched_skills: List[str] = []
    suggestions: List[Dict[str, Any]]
    rewritten_bullet_points: List[str] = []
    optimized_resume: str
    version_history: List[Dict[str, Any]] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "resume_optimizer_sessions"
