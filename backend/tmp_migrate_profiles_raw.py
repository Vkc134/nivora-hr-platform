import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie, Document
from dotenv import load_dotenv
import os
from uuid import UUID, uuid4
from datetime import datetime
from typing import Optional, List
from pydantic import Field
from enum import Enum

load_dotenv()
MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017/career_platform")

# Redefine models locally to avoid import issues
class AppRole(str, Enum):
    admin = "admin"
    student = "student"
    jobseeker = "jobseeker"
    hr = "hr"

class User(Document):
    id: UUID = Field(default_factory=uuid4)
    email: str
    role: AppRole
    class Settings:
        name = "users"

class Profile(Document):
    id: UUID = Field(default_factory=uuid4)
    user_id: UUID
    full_name: str = ""
    # Add other fields as needed if you want to copy them
    class Settings:
        name = "profiles"

class StudentProfile(Document):
    id: UUID = Field(default_factory=uuid4)
    user_id: UUID
    full_name: str = ""
    class Settings:
        name = "student_profiles"

class JobSeekerProfile(Document):
    id: UUID = Field(default_factory=uuid4)
    user_id: UUID
    full_name: str = ""
    class Settings:
        name = "jobseeker_profiles"

class HRProfile(Document):
    id: UUID = Field(default_factory=uuid4)
    user_id: UUID
    full_name: str = ""
    class Settings:
        name = "hr_profiles"

async def migrate():
    client = AsyncIOMotorClient(MONGODB_URL)
    db = client.get_database("career_platform")
    
    # We use raw motor to avoid model validation issues if fields changed
    print("Starting migration using raw motor...")
    
    profiles_col = db.get_collection("profiles")
    users_col = db.get_collection("users")
    
    student_col = db.get_collection("student_profiles")
    jobseeker_col = db.get_collection("jobseeker_profiles")
    hr_col = db.get_collection("hr_profiles")
    
    cursor = profiles_col.find({})
    migrated = 0
    
    async for p in cursor:
        user_id = p.get("user_id")
        if not user_id: continue
        
        user = await users_col.find_one({"_id": user_id})
        if not user: 
            print(f"User {user_id} not found")
            continue
            
        role = user.get("role")
        
        target_col = None
        if role == "student": target_col = student_col
        elif role == "jobseeker": target_col = jobseeker_col
        elif role == "hr": target_col = hr_col
        
        if target_col:
            # Check if exists
            exists = await target_col.find_one({"user_id": user_id})
            if not exists:
                await target_col.insert_one(p)
                migrated += 1
                print(f"Migrated {user.get('email')} -> {role}")

    print(f"Migrated {migrated} profiles.")

if __name__ == "__main__":
    asyncio.run(migrate())
