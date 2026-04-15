from uuid import UUID
from app.models import User, StudentProfile, JobSeekerProfile, HRProfile, AppRole, Profile

async def get_profile_by_user(user: User):
    """
    Unified function to get the correct specialized profile based on user role.
    Includes a lazy-migration check for resume fields.
    """
    profile = None
    if user.role == AppRole.student:
        profile = await StudentProfile.find_one(StudentProfile.user_id == user.id)
    elif user.role == AppRole.jobseeker:
        profile = await JobSeekerProfile.find_one(JobSeekerProfile.user_id == user.id)
    elif user.role == AppRole.hr:
        profile = await HRProfile.find_one(HRProfile.user_id == user.id)
    
    # If specialized profile exists but is missing resume info, try to restore from legacy
    if profile and hasattr(profile, "resume_url") and not profile.resume_url:
        legacy = await Profile.find_one(Profile.user_id == user.id)
        if legacy and getattr(legacy, "resume_url", None):
            profile.resume_url = legacy.resume_url
            profile.resume_name = getattr(legacy, "resume_name", "resume.pdf")
            await profile.save()

    if profile:
        return profile
        
    # Fallback to legacy profile if specialized doesn't exist yet
    return await Profile.find_one(Profile.user_id == user.id)


async def get_profile_by_user_id(user_id: UUID, role: AppRole):
    """
    Get profile by user ID and role provided.
    """
    if role == AppRole.student:
        return await StudentProfile.find_one(StudentProfile.user_id == user_id)
    elif role == AppRole.jobseeker:
        return await JobSeekerProfile.find_one(JobSeekerProfile.user_id == user_id)
    elif role == AppRole.hr:
        return await HRProfile.find_one(HRProfile.user_id == user_id)
    
    return await Profile.find_one(Profile.user_id == user_id)
