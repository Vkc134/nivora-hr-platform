import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
import os
from dotenv import load_dotenv
import sys

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from app.models import User, OrganizationUser

async def upgrade_user():
    load_dotenv()
    MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017/career_platform")
    client = AsyncIOMotorClient(MONGODB_URL)
    await init_beanie(database=client.career_platform, document_models=[User, OrganizationUser])
    
    # 1. Find user by email
    email = "donthiarun03@gmail.com"
    user = await User.find_one(User.email == email)
    if not user:
        print(f"User {email} not found")
        return
        
    print(f"Upgrading user {email} (ID: {user.id}) to MANAGER...")
    
    # 2. Update OrganizationUser records for this user
    org_users = await OrganizationUser.find(OrganizationUser.user_id == user.id).to_list()
    for ou in org_users:
        ou.role = "manager"
        ou.company_role = "manager"
        await ou.save()
        print(f"Updated OrgUser for company {ou.company_id}")
        
    print("Done.")

if __name__ == "__main__":
    asyncio.run(upgrade_user())
