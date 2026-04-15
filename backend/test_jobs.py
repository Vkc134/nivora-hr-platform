import asyncio
import os
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from app.models import Job
from dotenv import load_dotenv

load_dotenv()

async def test():
    MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017/career_platform")
    client = AsyncIOMotorClient(MONGODB_URL)
    await init_beanie(database=client.career_platform, document_models=[Job])
    
    print("Fetching jobs...")
    try:
        jobs = await Job.find(Job.is_active == True).to_list()
        print(f"Found {len(jobs)} active jobs")
        for j in jobs[:5]:
            print(f"- {j.title} (Active: {j.is_active})")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    asyncio.run(test())
