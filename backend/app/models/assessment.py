from datetime import datetime
from typing import Optional, List, Literal
from uuid import UUID, uuid4
from beanie import Document
from pydantic import BaseModel, Field


class TestCase(BaseModel):
    input: str
    expected_output: str

class AssessmentQuestion(BaseModel):
    id: UUID = Field(default_factory=uuid4)
    text: str
    type: Literal["mcq", "open_ended", "coding"] = "open_ended"
    options: List[str] = []           # Only used for MCQ
    correct_answer: Optional[str] = None  # Only used for MCQ (auto-grade)
    
    # Coding specific fields
    language: Optional[str] = "python"
    starter_code: Optional[str] = None
    test_cases: List[TestCase] = []


class Assessment(Document):
    id: UUID = Field(default_factory=uuid4)
    application_id: UUID
    title: str
    description: Optional[str] = None
    duration_minutes: int = 60
    questions: List[AssessmentQuestion] = []
    status: str = "assigned"  # assigned, submitted, reviewed
    score: Optional[int] = None
    feedback: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "assessments"
