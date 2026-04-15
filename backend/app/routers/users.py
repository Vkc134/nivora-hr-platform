from datetime import datetime
from typing import List
from fastapi import APIRouter, Depends, HTTPException, File, UploadFile, Request
from app.models import User, Profile, StudentProfile, JobSeekerProfile, HRProfile, AppRole, Application, Job, WebinarRegistration, Webinar, CandidateProfile
from app.schemas import UserOut, ProfileOut, ProfileUpdate, UserUpdate, UserActivityOut, ApplicationOut, WebinarRegistrationOut, JobOut, WebinarOut, CandidateProfileOut
from app.auth_utils import get_current_user, hash_password
from app.profile_utils import get_profile_by_user
from app.audit_utils import log_action
from app.services.resume_parser import parse_resume
from uuid import UUID
import shutil
import os

router = APIRouter()

@router.get("/me", response_model=UserOut)
async def get_me(user: User = Depends(get_current_user)):
    profile = await get_profile_by_user(user)
    candidate_profile = await CandidateProfile.find_one(CandidateProfile.user_id == user.id)
    user_out = UserOut.model_validate(user)
    user_out.profile = ProfileOut.model_validate(profile) if profile else None
    user_out.candidate_profile = CandidateProfileOut.model_validate(candidate_profile) if candidate_profile else None
    return user_out

@router.get("/{target_id}/profile", response_model=UserOut)
async def get_other_user_profile(target_id: UUID, current_user: User = Depends(get_current_user)):
    target_user = await User.find_one(User.id == target_id)
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")
        
    profile = await get_profile_by_user(target_user)
    candidate_profile = await CandidateProfile.find_one(CandidateProfile.user_id == target_id)
    
    user_out = UserOut.model_validate(target_user)
    user_out.profile = ProfileOut.model_validate(profile) if profile else None
    user_out.candidate_profile = CandidateProfileOut.model_validate(candidate_profile) if candidate_profile else None
    return user_out

@router.put("/me/settings", response_model=UserOut)
async def update_settings(
    data: UserUpdate,
    request: Request,
    user: User = Depends(get_current_user),
):
    update_data = data.model_dump(exclude_unset=True)
    if "password" in update_data:
        update_data["hashed_password"] = hash_password(update_data.pop("password"))
    
    if "marketing_enabled" in update_data:
        # GDPR: Store timestamp when marketing consent changes
        user.marketing_consent_timestamp = datetime.utcnow()

    for key, value in update_data.items():
        if hasattr(user, key):
            setattr(user, key, value)
    await user.save()
    
    await log_action(
        user_id=user.id,
        action_type="USER_SETTINGS_UPDATED",
        entity_type="USER",
        entity_id=user.id,
        request=request
    )
    
    profile = await get_profile_by_user(user)
    candidate_profile = await CandidateProfile.find_one(CandidateProfile.user_id == user.id)
    user_out = UserOut.model_validate(user)
    user_out.profile = ProfileOut.model_validate(profile) if profile else None
    user_out.candidate_profile = CandidateProfileOut.model_validate(candidate_profile) if candidate_profile else None
    return user_out

@router.delete("/me/gdpr/delete")
async def delete_my_data(user: User = Depends(get_current_user)):
    """GDPR Requirement: Right to be forgotten"""
    # Delete specialized profile
    profile = await get_profile_by_user(user)
    if profile: await profile.delete()
    # Delete user
    await user.delete()
    return {"status": "ok", "message": "All data deleted permanently"}

@router.get("/me/gdpr/export")
async def export_my_data(user: User = Depends(get_current_user)):
    """GDPR Requirement: Right to data portability"""
    profile = await get_profile_by_user(user)
    return {
        "user_info": {
            "id": str(user.id),
            "email": user.email,
            "role": user.role,
            "created_at": user.created_at.isoformat()
        },
        "profile": ProfileOut.model_validate(profile) if profile else None
    }

@router.put("/me/profile", response_model=ProfileOut)
async def update_profile(
    data: ProfileUpdate,
    request: Request,
    user: User = Depends(get_current_user),
):
    profile = await get_profile_by_user(user)
    if not profile or type(profile) == Profile:
        # Check for legacy Profile to migrate data
        legacy_profile = await Profile.find_one(Profile.user_id == user.id)
        
        profile_data = {"user_id": user.id}
        if legacy_profile:
            # Inherit common fields from legacy
            common_fields = ["full_name", "last_name", "headline", "avatar_url", "location", "skills", "bio", "mobile", "linkedin_url", "portfolio_url", "resume_url", "resume_name"]
            for field in common_fields:
                val = getattr(legacy_profile, field, None)
                if val is not None:
                    profile_data[field] = val

        if user.role == AppRole.student:
            profile = StudentProfile(**profile_data)
        elif user.role == AppRole.jobseeker:
            profile = JobSeekerProfile(**profile_data)
        elif user.role == AppRole.hr:
            profile = HRProfile(**profile_data)
        
        if profile:
            await profile.insert()

        else:
            raise HTTPException(status_code=404, detail="Profile not found")

    update_data = data.model_dump(exclude_unset=True)
    if update_data:
        # Update fields
        for key, value in update_data.items():
            if hasattr(profile, key):
                setattr(profile, key, value)
        await profile.save()
        
        await log_action(
            user_id=user.id,
            action_type="PROFILE_UPDATED",
            entity_type="PROFILE",
            entity_id=profile.user_id,
            request=request
        )
        
    return ProfileOut.model_validate(profile)
    
@router.post("/me/resume")
async def upload_resume(
    file: UploadFile = File(...),
    user: User = Depends(get_current_user)
):
    profile = await get_profile_by_user(user)
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    # Create folder if it doesn't exist
    os.makedirs("uploads/resumes", exist_ok=True)
    
    # Save file
    file_ext = os.path.splitext(file.filename)[1]
    file_name = f"resume_{user.id}{file_ext}"
    file_path = os.path.join("uploads/resumes", file_name)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # --- AUTO-PARSE: Extract and update profile fields ---
    updated_fields = []
    try:
        parsed = parse_resume(file_path)

        # 1. Skills — always merge (dedup)
        if parsed.get("skills"):
            current_skills = profile.skills if profile.skills is not None else []
            merged_skills = list(dict.fromkeys(current_skills + parsed["skills"]))
            profile.skills = merged_skills
            updated_fields.append("skills")

        # 2. Experience years — update if parsed value is > 0
        if parsed.get("experience_years") and parsed["experience_years"] > 0:
            profile.experience_years = parsed["experience_years"]
            updated_fields.append("experience_years")

        # 3. Education — only auto-fill if not already set
        if parsed.get("education") and not profile.education:
            profile.education = parsed["education"]
            updated_fields.append("education")

        # 4. Full name & Last name — only auto-fill if currently blank
        if parsed.get("full_name") and not profile.full_name:
            profile.full_name = parsed["full_name"]
            updated_fields.append("full_name")
        if parsed.get("last_name") and not profile.last_name:
            profile.last_name = parsed["last_name"]
            updated_fields.append("last_name")

        # 5. Phone / mobile — fill whichever field is empty
        parsed_phone = parsed.get("phone")
        if parsed_phone:
            if not profile.mobile:
                profile.mobile = parsed_phone
                updated_fields.append("mobile")
            if not profile.mobile_number:
                profile.mobile_number = parsed_phone
                updated_fields.append("mobile_number")

        # 6. Location — only auto-fill if not already set
        if parsed.get("location") and not profile.location:
            profile.location = parsed["location"]
            updated_fields.append("location")

        # 7. Certifications — merge new ones with existing (dedup)
        parsed_certs = parsed.get("certifications", [])
        if parsed_certs:
            current_certs = profile.certifications if profile.certifications is not None else []
            existing_lower = [c.lower() for c in current_certs]
            new_certs = [c for c in parsed_certs if c.lower() not in existing_lower]
            if new_certs:
                profile.certifications = current_certs + new_certs
                updated_fields.append("certifications")

        # 8. Current company — only auto-fill if not set
        if parsed.get("current_company") and not profile.current_company:
            profile.current_company = parsed["current_company"]
            updated_fields.append("current_company")

        # 9. Headline — only auto-fill if not set
        if parsed.get("headline") and not profile.headline:
            profile.headline = parsed["headline"]
            updated_fields.append("headline")

        # 10. Previous companies — only auto-fill if not set
        if parsed.get("previous_companies") and not profile.previous_companies:
            profile.previous_companies = parsed["previous_companies"]
            updated_fields.append("previous_companies")

        # 11. Bio — only auto-fill if not set
        if parsed.get("bio") and not profile.bio:
            profile.bio = parsed["bio"]
            updated_fields.append("bio")

        # 12. LinkedIn — only auto-fill if not set
        if parsed.get("linkedin_url") and not profile.linkedin_url:
            profile.linkedin_url = parsed["linkedin_url"]
            updated_fields.append("linkedin_url")

        # 13. Portfolio — only auto-fill if not set
        if parsed.get("portfolio_url") and not profile.portfolio_url:
            profile.portfolio_url = parsed["portfolio_url"]
            updated_fields.append("portfolio_url")

        print(f"[upload_resume] Updated profile fields: {updated_fields}")

    except Exception as e:
        # Non-fatal: log but don't block the upload
        print(f"[upload_resume] Resume parsing warning: {e}")

    profile.resume_url = f"/uploads/resumes/{file_name}"
    profile.resume_name = file.filename
    await profile.save()

    return {
        "resume_url": profile.resume_url,
        "resume_name": profile.resume_name,
        "updated_fields": updated_fields,
        "parse_method": parsed.get("parse_method", "regex"),
        "parse_warning": parsed.get("error"),   # e.g. "scanned PDF, could not read"
        "parsed_skills": profile.skills,
        "parsed_experience_years": profile.experience_years,
        "parsed_education": profile.education,
        "parsed_name": profile.full_name,
        "parsed_last_name": profile.last_name,
        "parsed_phone": profile.mobile or profile.mobile_number,
        "parsed_location": profile.location,
        "parsed_certifications": profile.certifications,
        "parsed_current_company": profile.current_company,
        "parsed_previous_companies": profile.previous_companies,
        "parsed_headline": profile.headline,
        "parsed_bio": profile.bio,
        "parsed_linkedin_url": profile.linkedin_url,
        "parsed_portfolio_url": profile.portfolio_url,
    }

@router.get("/", response_model=List[UserOut])
async def list_users(user: User = Depends(get_current_user)):
    if user.role != AppRole.admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    all_users = await User.find_all().to_list()
    # Enrich users with profiles
    results = []
    for u in all_users:
        profile = await get_profile_by_user(u)
        user_out = UserOut.model_validate(u)
        user_out.profile = ProfileOut.model_validate(profile) if profile else None
        results.append(user_out)
    
    return results

@router.delete("/{user_id}")
async def delete_user(user_id: str, request: Request, user: User = Depends(get_current_user)):
    if user.role != AppRole.admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    target_id = UUID(user_id)
    target_user = await User.find_one(User.id == target_id)
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")
        
    if target_user.id == user.id:
        raise HTTPException(status_code=400, detail="Cannot delete yourself")
        
    await target_user.delete()
    profile = await get_profile_by_user(target_user)
    if profile:
        await profile.delete()
        
    await log_action(
        user_id=user.id,
        action_type="USER_DELETED",
        entity_type="USER",
        entity_id=target_id,
        request=request
    )
        
    return {"status": "ok"}

from pydantic import BaseModel

class RoleUpdate(BaseModel):
    role: str

@router.put("/{user_id}/role")
async def update_user_role(user_id: str, data: RoleUpdate, request: Request, user: User = Depends(get_current_user)):
    if user.role != AppRole.admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    target_id = UUID(user_id)
    target_user = await User.find_one(User.id == target_id)
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")
        
    target_user.role = AppRole(data.role)
    await target_user.save()
    
    await log_action(
        user_id=user.id,
        action_type="USER_ROLE_UPDATED",
        entity_type="USER",
        entity_id=target_id,
        request=request
    )
    
    return {"status": "ok"}

@router.get("/{user_id}/activity", response_model=UserActivityOut)
async def get_user_activity(user_id: str, user: User = Depends(get_current_user)):
    if user.role != AppRole.admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    target_id = UUID(user_id)
    target_user = await User.find_one(User.id == target_id)
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # ── CASE 1: HR USER ──
    if target_user.role == AppRole.hr:
        # 1. Fetch Job Postings
        jobs = await Job.find(Job.created_by == target_id).sort(-Job.created_at).to_list()
        job_list = []
        for j in jobs:
            # Manually calculate applicant count for better display
            app_count = await Application.find(Application.job_id == j.id).count()
            j_out = JobOut.model_validate(j)
            j_out.applicant_count = app_count
            job_list.append(j_out)
        
        # 2. Fetch Resume Access Requests made by this HR
        # (Looking for apps where resume_requested_by_hr is True and the requester matches)
        hr_reqs = await Application.find(
            Application.requested_by_hr_id == target_id,
            Application.resume_requested_by_hr == True
        ).sort(-Application.unlock_requested_at).to_list()
        
        req_list = []
        from app.utils.masking_utils import mask_candidate_name
        for req in hr_reqs:
            job = await Job.find_one(Job.id == req.job_id)
            req_list.append({
                "application_id": str(req.id),
                "job_title": job.title if job else "Unknown Job",
                "masked_name": mask_candidate_name("", req.id),
                "requested_at": req.unlock_requested_at,
                "status": "unlocked" if req.resume_unlocked_by_admin else "pending"
            })
            
        return UserActivityOut(
            posted_jobs=job_list,
            resume_requests=req_list
        )
        
    # ── CASE 2: STUDENT / JOB SEEKER ──
    # 1. Fetch Job Applications
    apps = await Application.find(Application.user_id == target_id).to_list()
    app_list = []
    for app in apps:
        job = await Job.find_one(Job.id == app.job_id)
        app_out = ApplicationOut.model_validate(app)
        if job:
            app_out.job = JobOut.model_validate(job)
        app_list.append(app_out)
    
    # 2. Fetch Webinar Registrations
    regs = await WebinarRegistration.find(WebinarRegistration.user_id == target_id).to_list()
    reg_list = []
    for reg in regs:
        webinar = await Webinar.find_one(Webinar.id == reg.webinar_id)
        reg_out = WebinarRegistrationOut.model_validate(reg)
        if webinar:
            reg_out.webinar = WebinarOut.model_validate(webinar)
        reg_list.append(reg_out)
        
    return UserActivityOut(
        applications=app_list,
        webinar_registrations=reg_list
    )