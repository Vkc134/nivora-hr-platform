import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from app.models import User, Profile
from app.resume_optimizer.models import ResumeOptimizerSession

async def main():
    client = AsyncIOMotorClient("mongodb://localhost:27017")
    await init_beanie(database=client.career_compass, document_models=[User, Profile, ResumeOptimizerSession])
    session = await ResumeOptimizerSession.find_all().sort("-created_at").first_or_none()
    if session:
        print("======== RAW OPTIMIZED RESUME ========")
        print(session.optimized_resume)
        print("======================================")
    else:
        print("No sessions found.")

asyncio.run(main())
