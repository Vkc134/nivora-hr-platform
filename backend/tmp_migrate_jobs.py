import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
import os
from dotenv import load_dotenv
import sys

# Add the project root to sys.path to allow absolute imports
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.models import Job, User, OrganizationUser

async def run_migration():
    load_dotenv()
    MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017/career_platform")
    client = AsyncIOMotorClient(MONGODB_URL)
    
    print(f"Connecting to {MONGODB_URL}...")
    
    await init_beanie(
        database=client.career_platform,
        document_models=[Job, User, OrganizationUser]
    )
    
    print("Fetching jobs with missing company_id...")
    jobs_to_fix = await Job.find({"company_id": None}).to_list()
    print(f"Found {len(jobs_to_fix)} jobs to fix.")
    
    fixed_count = 0
    skipped_count = 0
    
    for job in jobs_to_fix:
        if job.created_by:
            user = await User.get(job.created_by)
            if user and user.company_id:
                job.company_id = user.company_id
                await job.save()
                fixed_count += 1
                print(f"Fixed Job '{job.title}' -> Company ID {user.company_id}")
            else:
                skipped_count += 1
                print(f"Skipped Job '{job.title}' (Creator not found or has no company)")
        else:
            skipped_count += 1
            print(f"Skipped Job '{job.title}' (No creator)")
            
    print(f"Migration complete: {fixed_count} fixed, {skipped_count} skipped.")

if __name__ == "__main__":
    asyncio.run(run_migration())
