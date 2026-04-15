import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from app.models import (
    User, Profile, Application, CandidateProfile, ApplicationStageHistory, AppRole
)
from app.database import MONGODB_URL
import os

async def migrate():
    print("Starting V2 Migration...")
    client = AsyncIOMotorClient(MONGODB_URL)
    await init_beanie(
        database=client.career_platform,
        document_models=[
            User, Profile, Application, CandidateProfile, ApplicationStageHistory
        ]
    )

    # 1. Create CandidateProfiles for existing students/jobseekers
    target_roles = [AppRole.student.value, AppRole.jobseeker.value]
    users = await User.find({"role": {"$in": target_roles}}).to_list()
    print(f"Found {len(users)} candidates to process.")
    
    cp_created = 0
    for user in users:
        existing_cp = await CandidateProfile.find_one(CandidateProfile.user_id == user.id)
        if not existing_cp:
            profile = await Profile.find_one(Profile.user_id == user.id)
            
            # Extract basic data if available
            education = []
            if profile and profile.education:
                education = [{"institution": profile.institution or "Unknown", "degree": profile.course or "Unknown"}]
            
            cp = CandidateProfile(
                user_id=user.id,
                candidate_type="fresher" if (profile and profile.is_fresher) else "experienced",
                education=education,
                preferred_locations=profile.preferred_locations if profile else [],
                # We can add more mapping here
            )
            await cp.insert()
            cp_created += 1
    
    print(f"Created {cp_created} CandidateProfile records.")

    # 2. Initialize ApplicationStageHistory for existing applications
    apps = await Application.find_all().to_list()
    print(f"Found {len(apps)} applications to process.")
    
    history_created = 0
    for app in apps:
        existing_history = await ApplicationStageHistory.find_one(ApplicationStageHistory.application_id == app.id)
        if not existing_history:
            # Create a history entry representing the current state
            history = ApplicationStageHistory(
                application_id=app.id,
                from_stage="none",
                to_stage=app.status,
                changed_by_user_id=app.user_id,
                changed_by_role="system",
                reason="Migration to V2 Workflow Engine",
                notes="Automatic entry created during system upgrade."
            )
            await history.insert()
            history_created += 1
            
    print(f"Created {history_created} ApplicationStageHistory records.")
    print("Migration Complete!")

if __name__ == "__main__":
    asyncio.run(migrate())
