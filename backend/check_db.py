import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie, Document
from uuid import UUID, uuid4
from typing import List, Dict, Any
from pydantic import Field
from datetime import datetime

class ResumeOptimizerSession(Document):
    id: UUID = Field(default_factory=uuid4)
    user_id: UUID
    resume_original: str
    job_description: str
    match_score: int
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

async def check_db():
    client = AsyncIOMotorClient("mongodb://localhost:27017")
    await init_beanie(database=client.career_platform, document_models=[ResumeOptimizerSession])
    
    count = await ResumeOptimizerSession.count()
    print(f"Total sessions: {count}")
    
    sessions = await ResumeOptimizerSession.find_all().to_list()
    for s in sessions:
        print(f"ID: {s.id}, User: {s.user_id}, Updated: {s.updated_at}")

if __name__ == "__main__":
    from uuid import uuid4
    asyncio.run(check_db())
