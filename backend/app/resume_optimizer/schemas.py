from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from uuid import UUID, uuid4
from datetime import datetime

class ResumeAnalyzeRequest(BaseModel):
    resume_text: Optional[str] = None
    job_description: str

class SuggestionSchema(BaseModel):
    original_text: str
    improved_text: str
    reason: str

class ResumeAnalyzeResponse(BaseModel):
    session_id: UUID
    match_score: int
    projected_score: int = 0
    missing_skills: List[str]
    matched_skills: List[str]
    suggestions: List[Dict[str, Any]]
    rewritten_bullet_points: List[str]
    optimized_resume: str

class ApplyEditRequest(BaseModel):
    session_id: UUID
    edit_type: str  # 'accept', 'manual_edit', 'reject'
    suggestion_index: Optional[int] = None
    original_text: Optional[str] = None
    new_text: str
    change_summary: str

class ResumeSessionResponse(BaseModel):
    id: UUID
    user_id: UUID
    resume_original: str
    job_description: str
    match_score: int
    projected_score: int = 0
    matched_skills: List[str] = []
    missing_skills: List[str] = []
    suggestions: List[Dict[str, Any]]
    optimized_resume: str
    version_history: List[Dict[str, Any]]
    created_at: datetime
    updated_at: datetime

class DownloadResponse(BaseModel):
    download_url: str
