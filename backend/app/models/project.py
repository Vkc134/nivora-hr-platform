from datetime import datetime
from typing import Optional, List
from uuid import UUID, uuid4
from beanie import Document, Link, PydanticObjectId
from pydantic import Field, EmailStr
from enum import Enum
import enum

class Project(Document):
    # Student Portfolio Projects
    id: UUID = Field(default_factory=uuid4)
    user_id: UUID
    title: str
    description: str
    tech_stack: List[str] = []
    github_url: Optional[str] = None
    live_demo_url: Optional[str] = None
    image_url: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    is_featured: bool = False
    visibility: str = "public" # public / private
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "user_projects"


class ProjectTask(Document):
    # Admin Assigned Tasks / Projects
    id: UUID = Field(default_factory=uuid4)
    title: str
    description: str
    category: str
    difficulty_level: str # beginner / intermediate / advanced
    estimated_time: Optional[str] = None
    required_skills: List[str] = []
    submission_type: str = "github" # github / file / both
    start_date: Optional[datetime] = None
    deadline: Optional[datetime] = None
    max_submissions: Optional[int] = None
    reward_type: str = "certificate" # certificate / internship / badge
    score_weightage: int = 100
    status: str = "draft" # draft / published / closed
    created_by: UUID
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "project_tasks"


class TaskSubmission(Document):
    id: UUID = Field(default_factory=uuid4)
    task_id: UUID
    user_id: UUID
    github_url: Optional[str] = None
    file_upload_url: Optional[str] = None
    notes: Optional[str] = None
    submission_status: str = "submitted" # submitted / reviewed / approved / rejected
    score: Optional[int] = None
    feedback: Optional[str] = None
    submitted_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "task_submissions"


