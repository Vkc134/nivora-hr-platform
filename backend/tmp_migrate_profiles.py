import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from dotenv import load_dotenv
import os
from uuid import UUID

# Import all models to ensure init_beanie works
from app.models import (
    User, Profile, StudentProfile, JobSeekerProfile, HRProfile, AppRole, Company, OrganizationUser, 
    Job, Application, Webinar, Project, Interview, CMSPage, LoginAttempt, ApiKey, AuditLog,
    DirectMessage, EmailLog, Notification, ImageUploadLog, SubscriptionPlan, HRSubscription,
    EmailOTP, VerifiedEmail, OTPRequestLog, ResumeOptimizerSession, ApplicationStageHistory,
    CandidateProfile, Resume, ScrapedJob, InterviewSlot, OfferLetter, Conversation, ConversationMessage, Assessment
)

load_dotenv()
MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017/career_platform")

async def migrate_profiles():
    client = AsyncIOMotorClient(MONGODB_URL)
    await init_beanie(
        database=client.career_platform,
        document_models=[
            User, Profile, StudentProfile, JobSeekerProfile, HRProfile, Company, OrganizationUser,
            Job, Application, Webinar, Project, Interview, CMSPage, LoginAttempt, ApiKey, AuditLog,
            DirectMessage, EmailLog, Notification, ImageUploadLog, SubscriptionPlan, HRSubscription,
            EmailOTP, VerifiedEmail, OTPRequestLog, ResumeOptimizerSession, ApplicationStageHistory,
            CandidateProfile, Resume, ScrapedJob, InterviewSlot, OfferLetter, Conversation, ConversationMessage, Assessment
        ]
    )

    print("Checking for profiles to migrate...")
    profiles = await Profile.find_all().to_list()
    print(f"Found {len(profiles)} legacy profiles.")

    migrated_count = 0
    for p in profiles:
        user = await User.find_one(User.id == p.user_id)
        if not user:
            print(f"No user found for profile {p.id}")
            continue

        # Check if already migrated
        exists = None
        if user.role == AppRole.student:
            exists = await StudentProfile.find_one(StudentProfile.user_id == user.id)
        elif user.role == AppRole.jobseeker:
            exists = await JobSeekerProfile.find_one(JobSeekerProfile.user_id == user.id)
        elif user.role == AppRole.hr:
            exists = await HRProfile.find_one(HRProfile.user_id == user.id)

        if exists:
            # print(f"Profile for user {user.email} already migrated.")
            continue

        # Prepare data
        data = p.model_dump(exclude={"id"})
        
        new_p = None
        if user.role == AppRole.student:
             new_p = StudentProfile(**data)
        elif user.role == AppRole.jobseeker:
             new_p = JobSeekerProfile(**data)
        elif user.role == AppRole.hr:
             # HRProfile doesn't have all Profile fields, but enough for now
             # We should filter it
             hr_fields = HRProfile.model_fields.keys()
             hr_data = {k: v for k, v in data.items() if k in hr_fields}
             new_p = HRProfile(**hr_data)
        
        if new_p:
            await new_p.insert()
            migrated_count += 1
            print(f"Migrated profile for {user.email} -> {user.role}")

    print(f"Migration complete: {migrated_count} profiles moved.")

if __name__ == "__main__":
    asyncio.run(migrate_profiles())
