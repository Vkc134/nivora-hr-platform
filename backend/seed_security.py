import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from datetime import datetime, timedelta
from uuid import uuid4
import os
import random
from dotenv import load_dotenv

# Import models
from app.models import LoginAttempt, AuditLog, User

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017/career_platform")

async def seed_security_data():
    print("Connecting to MongoDB...")
    client = AsyncIOMotorClient(MONGODB_URL)
    await init_beanie(
        database=client.career_platform,
        document_models=[LoginAttempt, AuditLog, User]
    )

    admin = await User.find_one(User.role == "admin")
    if not admin:
        print("No admin user found. Please create an admin account first.")
        return

    print("Seeding Login Attempts...")
    emails = ["admin@example.com", "hacker@unknown.net", "recruiter@talent.io", "jobseeker@gmail.com"]
    ips = ["192.168.1.1", "45.12.89.2", "10.0.0.8", "172.168.0.5"]
    
    for i in range(20):
        email = random.choice(emails)
        ip = random.choice(ips)
        success = random.choice([True, False, True, True])
        timestamp = datetime.utcnow() - timedelta(minutes=random.randint(1, 1440))
        
        attempt = LoginAttempt(
            email=email,
            ip_address=ip,
            success_flag=success,
            user_id=admin.id if success and email == "admin@example.com" else None,
            timestamp=timestamp
        )
        await attempt.insert()

    print("Seeding Audit Logs...")
    actions = ["USER_UPDATE", "JOB_POSTED", "CMS_PAGE_CREATED", "FILE_UPLOAD", "SETTINGS_CHANGED"]
    entities = ["USER", "JOB", "CMS_PAGE", "ASSET", "SYSTEM"]
    
    for i in range(15):
        log = AuditLog(
            user_id=admin.id,
            action_type=random.choice(actions),
            entity_type=random.choice(entities),
            entity_id=uuid4(), # Feed the required entity_id
            timestamp=datetime.utcnow() - timedelta(minutes=random.randint(1, 1440)),
            ip_address=random.choice(ips)
        )
        await log.insert()

    print("Seeding complete! Refresh your Security Dashboard.")

if __name__ == "__main__":
    asyncio.run(seed_security_data())
