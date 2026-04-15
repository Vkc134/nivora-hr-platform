import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from datetime import datetime, timedelta
from uuid import uuid4
import os
import random
from dotenv import load_dotenv

# Import models
from app.models import User, Job, Application, Promotion, Company

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017/career_platform")

async def seed_analytics():
    print("Connecting to MongoDB...")
    client = AsyncIOMotorClient(MONGODB_URL)
    await init_beanie(
        database=client.career_platform,
        document_models=[User, Job, Application, Promotion, Company]
    )

    admin = await User.find_one(User.role == "admin")
    if not admin:
        print("No admin user found. Please create an admin account first.")
        return

    print("Creating sample jobs...")
    for i in range(10):
        job = Job(
            title=f"Sample Job {i}",
            description="Sample description for analytics testing.",
            status="active" if i % 2 == 0 else "closed",
            created_by=admin.id,
            company_name="Analytics Corp",
            created_at=datetime.utcnow() - timedelta(days=random.randint(1, 60))
        )
        await job.insert()

    print("Creating sample applications...")
    jobs = await Job.find_all().to_list()
    for i in range(50):
        app = Application(
            job_id=random.choice(jobs).id,
            user_id=admin.id,
            status=random.choice(["pending", "reviewed", "accepted", "rejected"]),
            created_at=datetime.utcnow() - timedelta(days=random.randint(0, 150))
        )
        await app.insert()

    print("Creating sample promotions (Revenue)...")
    for i in range(5):
        promo = Promotion(
            job_id=random.choice(jobs).id,
            plan_type=random.choice(["standard", "premium", "enterprise"]),
            price=random.choice([49.0, 99.0, 249.0]),
            start_date=datetime.utcnow() - timedelta(days=10),
            end_date=datetime.utcnow() + timedelta(days=20),
            created_at=datetime.utcnow() - timedelta(days=15)
        )
        await promo.insert()

    print("Seeding complete! Refresh your Platform Analytics.")

if __name__ == "__main__":
    asyncio.run(seed_analytics())
