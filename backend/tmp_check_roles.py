import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
import os
from dotenv import load_dotenv
import sys

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from app.models import User, OrganizationUser

async def check_roles():
    load_dotenv()
    MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017/career_platform")
    client = AsyncIOMotorClient(MONGODB_URL)
    await init_beanie(database=client.career_platform, document_models=[User, OrganizationUser])
    
    users = await User.find().to_list()
    print(f"--- Users ---")
    for u in users:
        print(f"User: {u.email} | ID: {u.id} | Role: {u.role} | Company: {u.company_id}")
    
    org_users = await OrganizationUser.find().to_list()
    print(f"\n--- Organization Users ---")
    for ou in org_users:
        print(f"User ID: {ou.user_id} | Org ID: {ou.organization_id} | Role: {ou.role} | CompRole: {ou.company_role}")

if __name__ == "__main__":
    asyncio.run(check_roles())
