from __future__ import annotations
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID
from app.models import AppRole

class ProjectCreate(BaseModel):
    title: str
    description: str
    tech_stack: list[str] = []
    github_url: Optional[str] = None
    live_demo_url: Optional[str] = None
    image_url: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    is_featured: bool = False
    visibility: str = "public"


class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    tech_stack: Optional[list[str]] = None
    github_url: Optional[str] = None
    live_demo_url: Optional[str] = None
    image_url: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    is_featured: Optional[bool] = None
    visibility: Optional[str] = None


class ProjectOut(BaseModel):
    id: UUID
    user_id: UUID
    title: str
    description: str
    tech_stack: list[str]
    github_url: Optional[str] = None
    live_demo_url: Optional[str] = None
    image_url: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    is_featured: bool
    visibility: str
    created_at: datetime

    class Config:
        from_attributes = True

# Project Task (Admin Assigned)

class ProjectTaskCreate(BaseModel):
    title: str
    description: str
    category: str
    difficulty_level: str
    estimated_time: Optional[str] = None
    required_skills: List[str] = []
    submission_type: str = "github"
    start_date: Optional[datetime] = None
    deadline: Optional[datetime] = None
    max_submissions: Optional[int] = None
    reward_type: str = "certificate"
    score_weightage: int = 100
    status: str = "draft"


class ProjectTaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    difficulty_level: Optional[str] = None
    estimated_time: Optional[str] = None
    required_skills: Optional[List[str]] = None
    submission_type: Optional[str] = None
    start_date: Optional[datetime] = None
    deadline: Optional[datetime] = None
    max_submissions: Optional[int] = None
    reward_type: Optional[str] = None
    score_weightage: Optional[int] = None
    status: Optional[str] = None


class ProjectTaskOut(BaseModel):
    id: UUID
    title: str
    description: str
    category: str
    difficulty_level: str
    estimated_time: Optional[str] = None
    required_skills: List[str] = []
    submission_type: str
    start_date: Optional[datetime] = None
    deadline: Optional[datetime] = None
    max_submissions: Optional[int] = None
    reward_type: str
    score_weightage: int
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Task Submission

class TaskSubmissionCreate(BaseModel):
    task_id: UUID
    github_url: Optional[str] = None
    file_upload_url: Optional[str] = None
    notes: Optional[str] = None


class TaskSubmissionUpdate(BaseModel):
    submission_status: Optional[str] = None
    score: Optional[int] = None
    feedback: Optional[str] = None


class TaskSubmissionOut(BaseModel):
    id: UUID
    task_id: UUID
    user_id: UUID
    github_url: Optional[str] = None
    file_upload_url: Optional[str] = None
    notes: Optional[str] = None
    submission_status: str
    score: Optional[int] = None
    feedback: Optional[str] = None
    submitted_at: datetime
    task: Optional[ProjectTaskOut] = None
    user: Optional["UserOut"] = None

    class Config:
        from_attributes = True


# Message

