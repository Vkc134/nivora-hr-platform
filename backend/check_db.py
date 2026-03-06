import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
import os
from dotenv import load_dotenv

# Import models
from app.models import AuditLog, LoginAttempt

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017/career_platform")

async def check_data():
    client = AsyncIOMotorClient(MONGODB_URL)
    await init_beanie(
        database=client.career_platform,
        document_models=[AuditLog, LoginAttempt]
    )

    log_count = await AuditLog.count()
    attempt_count = await LoginAttempt.count()
    
    print(f"Audit Logs in DB: {log_count}")
    print(f"Login Attempts in DB: {attempt_count}")
    
    if log_count > 0:
        logs = await AuditLog.find_all().limit(5).to_list()
        for log in logs:
            print(f" - {log.action_type} on {log.entity_type} at {log.timestamp}")

if __name__ == "__main__":
    asyncio.run(check_data())
