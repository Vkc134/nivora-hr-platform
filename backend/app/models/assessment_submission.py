from datetime import datetime
from typing import Optional, List
from uuid import UUID, uuid4
from beanie import Document
from pydantic import BaseModel, Field


class AnswerItem(BaseModel):
    question_id: UUID
    answer_text: str


class GradedAnswer(BaseModel):
    question_id: UUID
    question_text: str
    answer_text: str
    question_type: str
    ai_score: Optional[int] = None       # 0–10 for open-ended, or scored for coding
    ai_feedback: Optional[str] = None    # AI explanation
    is_correct: Optional[bool] = None    # For MCQ
    tests_passed: Optional[int] = None   # For coding tasks
    total_tests: Optional[int] = None    # For coding tasks


class AssessmentSubmission(Document):
    id: UUID = Field(default_factory=uuid4)
    assessment_id: UUID
    user_id: UUID
    answers: List[AnswerItem] = []
    graded_answers: List[GradedAnswer] = []
    total_score: Optional[int] = None       # Sum / final computed score
    hr_score: Optional[int] = None          # HR override
    hr_feedback: Optional[str] = None
    status: str = "pending"                 # pending | graded | reviewed
    submitted_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "assessment_submissions"
