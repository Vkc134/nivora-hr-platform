# from typing import List, Optional
# from fastapi import APIRouter, Depends, HTTPException, status, Response
# from fastapi.responses import FileResponse
# import os
# from app.models import User, Application, Job, AppRole, Profile, OrganizationUser
# from app.auth_utils import get_current_user, require_role, get_optional_user
# from app.hr_access_schemas import MaskedApplicationOut, MaskedCandidateDetailOut, AdminAuditRequest
# from app.utils.masking_utils import mask_candidate_name, mask_email, mask_phone
# from app.services.match_engine import calculate_ai_match_score
# from uuid import UUID
# from datetime import datetime

# router = APIRouter()

# @router.get("/applications", response_model=List[MaskedApplicationOut])
# async def list_masked_applications(
#     user: User = Depends(require_role(AppRole.hr, AppRole.admin))
# ):
#     """Returns masked applications for HR evaluation."""
#     # HR only sees applications for jobs they created, Admin sees all
#     if user.role == AppRole.admin:
#         apps = await Application.find_all().to_list()
#     else:
#         # HR sees all candidates for their jobs or company's jobs
#         org_user = await OrganizationUser.find_one(
#             OrganizationUser.user_id == user.id,
#             OrganizationUser.company_id == user.company_id
#         ) if user.company_id else None
        
#         is_manager = org_user and org_user.company_role == "manager"
        
#         if is_manager and user.company_id:
#             company_members = await User.find(
#                 User.company_id == user.company_id
#             ).to_list()
#             member_ids = [m.id for m in company_members]
#             hr_jobs = await Job.find(
#                 {"created_by": {"$in": member_ids}}
#             ).to_list()
#         else:
#             hr_jobs = await Job.find(
#                 Job.created_by == user.id
#             ).to_list()
                
#         job_ids = [job.id for job in hr_jobs]
#         apps = await Application.find({"job_id": {"$in": job_ids}}).to_list()



#     result = []
#     for app in apps:
#         job = await Job.find_one(Job.id == app.job_id)
#         profile = await Profile.find_one(Profile.user_id == app.user_id)
#         applicant_user = await User.find_one(User.id == app.user_id)
        
#         # MASKING LOGIC
#         can_see_full = app.resume_unlocked_by_admin or user.role == AppRole.admin
        
#         name = profile.full_name if profile and can_see_full else mask_candidate_name("", app.id)
#         email = applicant_user.email if applicant_user and can_see_full else mask_email()
#         phone_raw = (profile.mobile_number or profile.mobile) if profile else None
#         phone = phone_raw if phone_raw and (app.contact_unlocked or user.role == AppRole.admin) else mask_phone()
#         resume = app.resume_url if app.resume_unlocked_by_admin or user.role == AppRole.admin else None
        
#         app_json = app.model_dump()
        
#         colleague_already_unlocked = False
#         colleague_job_title = None
#         if user.company_id and not can_see_full:
#             sibling = await Application.find_one(
#                 {"user_id": app.user_id,
#                  "resume_unlocked_by_admin": True,
#                  "id": {"$ne": app.id}}
#             )
#             if sibling:
#                 sibling_job = await Job.find_one(Job.id == sibling.job_id)
#                 if sibling_job:
#                     sibling_creator = await User.find_one(
#                         User.id == sibling_job.created_by
#                     )
#                     if sibling_creator and sibling_creator.company_id == user.company_id:
#                         colleague_already_unlocked = True
#                         colleague_job_title = sibling_job.title
        
#         app_json["colleague_already_unlocked"] = colleague_already_unlocked
#         app_json["colleague_job_title"] = colleague_job_title

#         app_json.update({
#             "candidate_name": name,
#             "candidate_email": email,
#             "candidate_phone": phone,
#             "resume_url": resume,
#             "job": job,
#             # Profile data (non-PII) – safe to expose to HR
#             "skills": profile.skills if profile else [],
#             "experience_years": profile.experience_years if profile else 0,
#             "education": profile.education if profile else None,
#             "current_company": profile.current_company if profile else None,
#             "notice_period": profile.notice_period if profile else None,
#             "current_ctc": profile.current_ctc if profile else None,
#             "expected_ctc": profile.expected_ctc if profile else None,
#             # ── AI Match Score (Stored in application to reflect state at apply-time) ──
#             "match_score": app.match_score if app.match_score is not None else calculate_ai_match_score(profile, job),
#             # ─────────────────────────────────────────────────────────────────────────────
#         })
        
#         result.append(MaskedApplicationOut(**app_json))
        
#     return result


# @router.get("/application/{application_id}", response_model=MaskedCandidateDetailOut)
# async def get_masked_candidate_detail(
#     application_id: UUID,
#     user: User = Depends(require_role(AppRole.hr, AppRole.admin))
# ):
#     """Returns full masked candidate profile for a specific application. No PII exposed."""
#     app = await Application.find_one(Application.id == application_id)
#     if not app:
#         raise HTTPException(status_code=404, detail="Application not found")

#     # Authorization: HR can only see candidates for their own jobs or company jobs if manager
#     if user.role != AppRole.admin:
#         job = await Job.find_one(Job.id == app.job_id)
#         if not job:
#             raise HTTPException(status_code=403,
#                 detail="Not authorized to view this candidate")
#         if job.created_by != user.id:
#             if not user.company_id:
#                 raise HTTPException(status_code=403,
#                     detail="Not authorized to view this candidate")
#             job_creator = await User.find_one(User.id == job.created_by)
#             if not job_creator or job_creator.company_id != user.company_id:
#                 raise HTTPException(status_code=403,
#                     detail="Not authorized to view this candidate")
#             org_user = await OrganizationUser.find_one(
#                 OrganizationUser.user_id == user.id,
#                 OrganizationUser.company_id == user.company_id
#             )
#             if not org_user or org_user.company_role != "manager":
#                 raise HTTPException(status_code=403,
#                     detail="Only hiring managers can view teammate candidates")
    
#     job = await Job.find_one(Job.id == app.job_id)
#     profile = await Profile.find_one(Profile.user_id == app.user_id)
#     if profile and user.id != app.user_id: # Don't count self-views
#         profile.profile_views += 1
#         await profile.save()
        
#     applicant_user = await User.find_one(User.id == app.user_id)
    
#     # MASKING LOGIC
#     can_see_full = app.resume_unlocked_by_admin or user.role == AppRole.admin
    
#     name = profile.full_name if profile and can_see_full else mask_candidate_name("", app.id)
#     email = applicant_user.email if applicant_user and can_see_full else mask_email()
#     phone_val = (profile.mobile_number or profile.mobile) if profile else None
#     phone = phone_val if phone_val and (app.contact_unlocked or user.role == AppRole.admin) else mask_phone()
#     resume = app.resume_url if app.resume_unlocked_by_admin or user.role == AppRole.admin else None

#     return MaskedCandidateDetailOut(
#         id=app.id,
#         job_id=app.job_id,
#         user_id=app.user_id,
#         status=app.status,
#         match_score=app.match_score,
#         created_at=app.created_at,
#         cover_letter=app.cover_letter,
#         resume_requested_by_hr=app.resume_requested_by_hr,
#         resume_unlocked_by_admin=app.resume_unlocked_by_admin,
#         contact_unlocked=app.contact_unlocked,
#         unlock_requested_at=app.unlock_requested_at,
#         candidate_name=name,
#         candidate_email=email,
#         candidate_phone=phone,
#         resume_url=resume,
#         # Profile data (non-PII)
#         skills=profile.skills if profile else [],
#         experience_years=profile.experience_years if profile else 0,
#         education=profile.education if profile else None,
#         headline=profile.headline if profile else None,
#         location=profile.location if profile else None,
#         bio=profile.bio if profile else None,
#         certifications=profile.certifications if profile else [],
#         projects=profile.projects if profile else None,
#         is_fresher=profile.is_fresher if profile else False,
#         current_company=profile.current_company if profile else None,
#         previous_companies=profile.previous_companies if profile else None,
#         relevant_experience=profile.relevant_experience if profile else None,
#         current_ctc=profile.current_ctc if profile else None,
#         expected_ctc=profile.expected_ctc if profile else None,
#         notice_period=profile.notice_period if profile else None,
#         is_currently_working=profile.is_currently_working if profile else True,
#         job=job,
#     )


# @router.post("/request-resume/{application_id}")
# async def request_resume_access(
#     application_id: UUID,
#     user: User = Depends(require_role(AppRole.hr))
# ):
#     """HR requests admin to unlock a resume."""
#     app = await Application.find_one(Application.id == application_id)
#     if not app:
#         raise HTTPException(status_code=404, detail="Application not found")
        
#     # Verify HR owns this job or is manager in the same company
#     job = await Job.find_one(Job.id == app.job_id)
#     if not job:
#         raise HTTPException(status_code=403,
#             detail="Not authorized to request access for this application")
#     if job.created_by != user.id:
#         if not user.company_id:
#             raise HTTPException(status_code=403,
#                 detail="Not authorized to request access for this application")
#         job_creator = await User.find_one(User.id == job.created_by)
#         if not job_creator or job_creator.company_id != user.company_id:
#             raise HTTPException(status_code=403,
#                 detail="Not authorized to request access for this application")
#         org_user = await OrganizationUser.find_one(
#             OrganizationUser.user_id == user.id,
#             OrganizationUser.company_id == user.company_id
#         )
#         if not org_user or org_user.company_role != "manager":
#             raise HTTPException(status_code=403,
#                 detail="Only hiring managers can request access for teammate jobs")
        
#     if app.resume_requested_by_hr:
#         return {"message": "Access already requested"}
        
#     from app.services.subscription_service import check_resume_unlock_permission, increment_resume_unlock_usage
    
#     is_allowed, limit, used = await check_resume_unlock_permission(user.id)

#     if is_allowed:
#         app.resume_requested_by_hr = True
#         app.resume_unlocked_by_admin = True  # Auto-unlock!
#         app.unlock_requested_at = datetime.utcnow()
#         app.requested_by_hr_id = user.id
#         await app.save()
        
#         # Increment usage
#         await increment_resume_unlock_usage(user.id)
        
#         return {
#             "message": f"Resume access automatically approved (Usage: {used + 1}/{'Unlimited' if limit == -1 else limit})",
#             "auto_approved": True
#         }
        
#     # Standard manual path if over limit
#     app.resume_requested_by_hr = True
#     app.unlock_requested_at = datetime.utcnow()
#     app.requested_by_hr_id = user.id
#     await app.save()
    
#     return {
#         "message": "Plan limit reached. Resume access request sent to Admin for manual approval.",
#         "limit_reached": True
#     }

# @router.get("/admin/requests", response_model=List[AdminAuditRequest])
# async def get_pending_requests(
#     user: User = Depends(require_role(AppRole.admin))
# ):
#     """
#     Admin views all pending resume unlock requests with full audit context.
#     Shows:
#     - Masked candidate (for UI consistency)
#     - Real candidate info (Admin only)
#     - HR requester info (with fallback for old records)
#     """
#     apps = await Application.find(
#         Application.resume_requested_by_hr == True,
#         Application.resume_unlocked_by_admin == False
#     ).to_list()

#     result: List[AdminAuditRequest] = []

#     for app in apps:
#         # =========================
#         # CANDIDATE (APPLICANT)
#         # =========================
#         candidate_user = await User.find_one(User.id == app.user_id)
#         candidate_profile = await Profile.find_one(Profile.user_id == app.user_id)

#         candidate_full_name = (
#             candidate_profile.full_name
#             if candidate_profile and candidate_profile.full_name
#             else "Unknown Candidate"
#         )

#         candidate_email = (
#             candidate_user.email
#             if candidate_user
#             else None
#         )

#         masked_name = mask_candidate_name("", app.id)

#         # =========================
#         # HR REQUESTER (AUDIT SAFE)
#         # =========================
#         hr_user = None
#         hr_profile = None

#         # Case 1: New requests (audit field exists)
#         if hasattr(app, "requested_by_hr_id") and app.requested_by_hr_id:
#             hr_user = await User.find_one(User.id == app.requested_by_hr_id)
#             hr_profile = await Profile.find_one(Profile.user_id == app.requested_by_hr_id)

#         # Case 2: Old requests (fallback to job owner)
#         if hr_user is None:
#             job_for_hr = await Job.find_one(Job.id == app.job_id)
#             if job_for_hr and job_for_hr.created_by:
#                 hr_user = await User.find_one(User.id == job_for_hr.created_by)
#                 hr_profile = await Profile.find_one(Profile.user_id == job_for_hr.created_by)

#         hr_name = (
#             hr_profile.full_name
#             if hr_profile and hr_profile.full_name
#             else (hr_user.email if hr_user else "Unknown HR")
#         )

#         hr_email = (
#             hr_user.email
#             if hr_user
#             else None
#         )

#         # =========================
#         # JOB INFO
#         # =========================
#         job = await Job.find_one(Job.id == app.job_id)
#         job_title = job.title if job else "Unknown Job"

#         # =========================
#         # BUILD ADMIN AUDIT OBJECT
#         # =========================
#         result.append(
#             AdminAuditRequest(
#                 application_id=app.id,
#                 masked_candidate_name=masked_name,
#                 candidate_full_name=candidate_full_name,
#                 candidate_email=candidate_email,
#                 hr_requester_name=hr_name,
#                 hr_requester_email=hr_email,
#                 job_title=job_title,
#                 unlock_requested_at=app.unlock_requested_at,
#                 status=app.status,
#                 resume_unlocked_by_admin=app.resume_unlocked_by_admin,
#             )
#         )

#     return result

# @router.post("/admin/unlock/{application_id}")
# async def admin_unlock_application(
#     application_id: UUID,
#     user: User = Depends(require_role(AppRole.admin))
# ):
#     """Admin unlocks resume and contact for HR."""
#     app = await Application.find_one(Application.id == application_id)
#     if not app:
#         raise HTTPException(status_code=404, detail="Application not found")
        
#     app.resume_unlocked_by_admin = True
#     app.contact_unlocked = True
    
#     # If the candidate was pending admin review, move them to the next stage
#     if app.status == "pending_admin_review":
#         app.status = "new"
        
#     await app.save()
    
#     return {"message": "Application data unlocked for HR"}
# @router.post("/admin/unlock-all")
# async def admin_unlock_all_pending(
#     user: User = Depends(require_role(AppRole.admin))
# ):
#     """Admin unlocks ALL pending resume requests at once."""
#     pending_apps = await Application.find(
#         Application.resume_requested_by_hr == True,
#         Application.resume_unlocked_by_admin == False
#     ).to_list()
    
#     count = 0
#     for app in pending_apps:
#         app.resume_unlocked_by_admin = True
#         app.contact_unlocked = True
#         if app.status == "pending_admin_review":
#             app.status = "new"
#         await app.save()
#         count += 1
    
#     return {"message": f"Successfully unlocked {count} applications", "count": count}

# @router.post("/admin/clear-all")
# async def admin_clear_all_pending(
#     user: User = Depends(require_role(AppRole.admin))
# ):
#     """Admin rejects/removes ALL pending resume requests at once."""
#     pending_apps = await Application.find(
#         Application.resume_requested_by_hr == True,
#         Application.resume_unlocked_by_admin == False
#     ).to_list()
    
#     count = 0
#     for app in pending_apps:
#         app.resume_requested_by_hr = False
#         app.unlock_requested_at = None
#         await app.save()
#         count += 1
    
#     return {"message": f"Successfully cleared {count} pending requests", "count": count}
# @router.get("/resume-preview/{application_id}")
# async def preview_resume(
#     application_id: UUID,
#     token: Optional[str] = None,
#     current_user: User = Depends(get_optional_user)
# ):
#     """HR previews an approved resume in the browser."""
#     # Use standard auth or query param fallback
#     user = current_user
#     if not user and token:
#         try:
#             from app.auth_utils import get_current_user
#             user = await get_current_user(token)
#         except:
#             user = None

#     if not user or (user.role != AppRole.hr and user.role != AppRole.admin):
#         raise HTTPException(status_code=401, detail="Unauthorized")

#     print(f"[DEBUG] Resume preview request for app: {application_id} by user: {user.email}")
#     app = await Application.find_one(Application.id == application_id)
#     if not app:
#         raise HTTPException(status_code=404, detail="Application not found")
    
#     # Check if HR owns the job
#     job = await Job.find_one(Job.id == app.job_id)
#     if not job or job.created_by != user.id:
#         raise HTTPException(status_code=403, detail="Not authorized to view this resume")
        
#     # Verify Admin Approval
#     if not app.resume_unlocked_by_admin:
#         raise HTTPException(status_code=403, detail="Resume access not yet approved by Admin")
        
#     if not app.resume_url:
#         raise HTTPException(status_code=404, detail="Resume file not found")
        
#     # Standardize path
#     file_path = app.resume_url.lstrip("/")
#     if not os.path.exists(file_path):
#         raise HTTPException(status_code=404, detail="Physical resume file missing on server")
        
#     return FileResponse(
#         file_path, 
#         media_type="application/pdf",
#         headers={
#             "Content-Type": "application/pdf",
#             "Content-Disposition": "inline"
#         }
#     )


# @router.get("/pending-count")
# async def get_pending_resume_count(
#     user: User = Depends(require_role(AppRole.hr))
# ):
#     """
#     Returns the number of resume requests made by this HR that are still
#     awaiting admin approval (i.e. limit-exceeded requests).
#     Used by the frontend to show the 'Upgrade to unlock' banner.
#     """
#     count = await Application.find(
#         Application.requested_by_hr_id == user.id,
#         Application.resume_requested_by_hr == True,
#         Application.resume_unlocked_by_admin == False,
#     ).count()

#     return {"pending_count": count}


# # new code (test code)




from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Response
from fastapi.responses import FileResponse
import os
from app.models import User, Application, Job, AppRole, Profile, OrganizationUser
from app.auth_utils import get_current_user, require_role, get_optional_user
from app.hr_access_schemas import MaskedApplicationOut, MaskedCandidateDetailOut, AdminAuditRequest
from app.utils.masking_utils import mask_candidate_name, mask_email, mask_phone
from app.services.match_engine import calculate_ai_match_score
from uuid import UUID
from datetime import datetime

router = APIRouter()

@router.get("/applications", response_model=List[MaskedApplicationOut])
async def list_masked_applications(
    user: User = Depends(require_role(AppRole.hr, AppRole.admin))
):
    """Returns masked applications for HR evaluation."""
    if user.role == AppRole.admin:
        apps = await Application.find_all().to_list()
    else:
        # ROLE-BASED: manager sees all company jobs, recruiter sees own jobs
        if user.company_id:
            org_user = await OrganizationUser.find_one(
                OrganizationUser.user_id == user.id,
                OrganizationUser.company_id == user.company_id
            )
            is_manager = org_user and org_user.company_role == "manager"
            
            if is_manager:
                company_members = await User.find(
                    User.company_id == user.company_id
                ).to_list()
                member_ids = [m.id for m in company_members]
                hr_jobs = await Job.find(
                    {"created_by": {"$in": member_ids}}
                ).to_list()
            else:
                hr_jobs = await Job.find(
                    Job.created_by == user.id
                ).to_list()
        else:
            hr_jobs = await Job.find(
                Job.created_by == user.id
            ).to_list()

        job_ids = [job.id for job in hr_jobs]
        apps = await Application.find({"job_id": {"$in": job_ids}}).to_list()

    from app.schemas.job import JobOut

    result = []
    for app in apps:
        job = await Job.find_one(Job.id == app.job_id)
        profile = await Profile.find_one(Profile.user_id == app.user_id)
        applicant_user = await User.find_one(User.id == app.user_id)

        can_see_full = app.resume_unlocked_by_admin or user.role == AppRole.admin

        name = profile.full_name if profile and can_see_full else mask_candidate_name("", app.id)
        email = applicant_user.email if applicant_user and can_see_full else mask_email()
        phone_raw = (getattr(profile, "mobile", None) or getattr(profile, "mobile_number", None)) if profile else None
        phone = phone_raw if phone_raw and (app.contact_unlocked or user.role == AppRole.admin) else mask_phone()
        resume = app.resume_url if app.resume_unlocked_by_admin or user.role == AppRole.admin else None

        app_json = app.model_dump()

        # COLLEAGUE NOTICE: inform but never give free access
        colleague_already_unlocked = False
        colleague_job_title = None
        if user.company_id and not can_see_full:
            # Query builder is safer than raw dict for UUID comparisons
            sibling = await Application.find_one(
                Application.user_id == app.user_id,
                Application.resume_unlocked_by_admin == True,
                Application.id != app.id
            )
            if sibling:
                sibling_job = await Job.find_one(Job.id == sibling.job_id)
                if sibling_job:
                    sibling_creator = await User.find_one(User.id == sibling_job.created_by)
                    if sibling_creator and sibling_creator.company_id == user.company_id:
                        colleague_already_unlocked = True
                        colleague_job_title = sibling_job.title

        # Explicitly build the data dict for validation
        data = {
            **app_json,
            "colleague_already_unlocked": colleague_already_unlocked,
            "colleague_job_title": colleague_job_title,
            "candidate_name": name,
            "candidate_email": email,
            "candidate_phone": phone,
            "resume_url": resume,
            "job": JobOut.model_validate(job) if job else None,
            "skills": profile.skills if profile else [],
            "experience_years": profile.experience_years if profile else 0,
            "education": profile.education if profile else None,
            "current_company": profile.current_company if profile else None,
            "notice_period": profile.notice_period if profile else None,
            "current_ctc": profile.current_ctc if profile else None,
            "expected_ctc": profile.expected_ctc if profile else None,
            "match_score": app.match_score if app.match_score is not None else calculate_ai_match_score(profile, job),
        }

        result.append(MaskedApplicationOut.model_validate(data))

    return result


@router.get("/application/{application_id}", response_model=MaskedCandidateDetailOut)
async def get_masked_candidate_detail(
    application_id: UUID,
    user: User = Depends(require_role(AppRole.hr, AppRole.admin))
):
    """Returns full masked candidate profile for a specific application."""
    app = await Application.find_one(Application.id == application_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    if user.role != AppRole.admin:
        job = await Job.find_one(Job.id == app.job_id)
        if not job:
            raise HTTPException(status_code=403, detail="Not authorized to view this candidate")
        if job.created_by != user.id:
            if not user.company_id:
                raise HTTPException(status_code=403, detail="Not authorized to view this candidate")
            job_creator = await User.find_one(User.id == job.created_by)
            if not job_creator or job_creator.company_id != user.company_id:
                raise HTTPException(status_code=403, detail="Not authorized to view this candidate")
            org_user = await OrganizationUser.find_one(
                OrganizationUser.user_id == user.id,
                OrganizationUser.company_id == user.company_id
            )
            if not org_user or org_user.company_role != "manager":
                raise HTTPException(status_code=403,
                    detail="Only hiring managers can view teammate candidates")

    job = await Job.find_one(Job.id == app.job_id)
    profile = await Profile.find_one(Profile.user_id == app.user_id)

    applicant_user = await User.find_one(User.id == app.user_id)
    can_see_full = app.resume_unlocked_by_admin or user.role == AppRole.admin

    name = profile.full_name if profile and can_see_full else mask_candidate_name("", app.id)
    email = applicant_user.email if applicant_user and can_see_full else mask_email()
    phone_val = getattr(profile, "mobile", None) if profile else None
    phone = phone_val if phone_val and (app.contact_unlocked or user.role == AppRole.admin) else mask_phone()
    resume = app.resume_url if app.resume_unlocked_by_admin or user.role == AppRole.admin else None

    return MaskedCandidateDetailOut(
        id=app.id,
        job_id=app.job_id,
        user_id=app.user_id,
        status=app.status,
        match_score=app.match_score,
        created_at=app.created_at,
        cover_letter=app.cover_letter,
        resume_requested_by_hr=app.resume_requested_by_hr,
        resume_unlocked_by_admin=app.resume_unlocked_by_admin,
        contact_unlocked=app.contact_unlocked,
        unlock_requested_at=app.unlock_requested_at,
        candidate_name=name,
        candidate_email=email,
        candidate_phone=phone,
        resume_url=resume,
        skills=profile.skills if profile else [],
        experience_years=profile.experience_years if profile else 0,
        education=profile.education if profile else None,
        headline=profile.headline if profile else None,
        location=profile.location if profile else None,
        bio=profile.bio if profile else None,
        certifications=profile.certifications if profile else [],
        projects=profile.projects if profile else None,
        is_fresher=profile.is_fresher if profile else False,
        current_company=profile.current_company if profile else None,
        previous_companies=profile.previous_companies if profile else None,
        relevant_experience=profile.relevant_experience if profile else None,
        current_ctc=profile.current_ctc if profile else None,
        expected_ctc=profile.expected_ctc if profile else None,
        notice_period=profile.notice_period if profile else None,
        is_currently_working=profile.is_currently_working if profile else True,
        job=job,
    )


@router.post("/request-resume/{application_id}")
async def request_resume_access(
    application_id: UUID,
    user: User = Depends(require_role(AppRole.hr))
):
    """HR requests admin to unlock a resume. Every recruiter pays their own quota."""
    app = await Application.find_one(Application.id == application_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    job = await Job.find_one(Job.id == app.job_id)
    if not job:
        raise HTTPException(status_code=403,
            detail="Not authorized to request access for this application")
    if job.created_by != user.id:
        if not user.company_id:
            raise HTTPException(status_code=403,
                detail="Not authorized to request access for this application")
        job_creator = await User.find_one(User.id == job.created_by)
        if not job_creator or job_creator.company_id != user.company_id:
            raise HTTPException(status_code=403,
                detail="Not authorized to request access for this application")
        org_user = await OrganizationUser.find_one(
            OrganizationUser.user_id == user.id,
            OrganizationUser.company_id == user.company_id
        )
        if not org_user or org_user.company_role != "manager":
            raise HTTPException(status_code=403,
                detail="Only hiring managers can request access for teammate jobs")

    if app.resume_requested_by_hr:
        return {"message": "Access already requested"}

    from app.services.subscription_service import check_resume_unlock_permission, increment_resume_unlock_usage

    is_allowed, limit, used = await check_resume_unlock_permission(user.id)

    if is_allowed:
        app.resume_requested_by_hr = True
        app.resume_unlocked_by_admin = True
        app.unlock_requested_at = datetime.utcnow()
        app.requested_by_hr_id = user.id
        await app.save()
        await increment_resume_unlock_usage(user.id)
        return {
            "message": f"Resume access automatically approved (Usage: {used + 1}/{'Unlimited' if limit == -1 else limit})",
            "auto_approved": True
        }

    app.resume_requested_by_hr = True
    app.unlock_requested_at = datetime.utcnow()
    app.requested_by_hr_id = user.id
    await app.save()
    return {
        "message": "Plan limit reached. Resume access request sent to Admin for manual approval.",
        "limit_reached": True
    }


@router.get("/admin/requests", response_model=List[AdminAuditRequest])
async def get_pending_requests(
    user: User = Depends(require_role(AppRole.admin))
):
    """Admin views all pending resume unlock requests with full audit context."""
    apps = await Application.find(
        Application.resume_requested_by_hr == True,
        Application.resume_unlocked_by_admin == False
    ).to_list()

    result: List[AdminAuditRequest] = []

    for app in apps:
        candidate_user = await User.find_one(User.id == app.user_id)
        candidate_profile = await Profile.find_one(Profile.user_id == app.user_id)
        candidate_full_name = (
            candidate_profile.full_name
            if candidate_profile and candidate_profile.full_name
            else "Unknown Candidate"
        )
        candidate_email = candidate_user.email if candidate_user else None
        masked_name = mask_candidate_name("", app.id)

        hr_user = None
        hr_profile = None
        if hasattr(app, "requested_by_hr_id") and app.requested_by_hr_id:
            hr_user = await User.find_one(User.id == app.requested_by_hr_id)
            hr_profile = await Profile.find_one(Profile.user_id == app.requested_by_hr_id)
        if hr_user is None:
            job_for_hr = await Job.find_one(Job.id == app.job_id)
            if job_for_hr and job_for_hr.created_by:
                hr_user = await User.find_one(User.id == job_for_hr.created_by)
                hr_profile = await Profile.find_one(Profile.user_id == job_for_hr.created_by)

        hr_name = (
            hr_profile.full_name if hr_profile and hr_profile.full_name
            else (hr_user.email if hr_user else "Unknown HR")
        )
        hr_email = hr_user.email if hr_user else None
        job = await Job.find_one(Job.id == app.job_id)
        job_title = job.title if job else "Unknown Job"

        result.append(
            AdminAuditRequest(
                application_id=app.id,
                masked_candidate_name=masked_name,
                candidate_full_name=candidate_full_name,
                candidate_email=candidate_email,
                hr_requester_name=hr_name,
                hr_requester_email=hr_email,
                job_title=job_title,
                unlock_requested_at=app.unlock_requested_at,
                status=app.status,
                resume_unlocked_by_admin=app.resume_unlocked_by_admin,
            )
        )

    return result


@router.post("/admin/unlock/{application_id}")
async def admin_unlock_application(
    application_id: UUID,
    user: User = Depends(require_role(AppRole.admin))
):
    """Admin unlocks resume and contact for HR."""
    app = await Application.find_one(Application.id == application_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    app.resume_unlocked_by_admin = True
    app.contact_unlocked = True
    if app.status == "pending_admin_review":
        app.status = "new"
    await app.save()
    return {"message": "Application data unlocked for HR"}


@router.post("/admin/unlock-all")
async def admin_unlock_all_pending(
    user: User = Depends(require_role(AppRole.admin))
):
    """Admin unlocks ALL pending resume requests at once."""
    pending_apps = await Application.find(
        Application.resume_requested_by_hr == True,
        Application.resume_unlocked_by_admin == False
    ).to_list()
    count = 0
    for app in pending_apps:
        app.resume_unlocked_by_admin = True
        app.contact_unlocked = True
        if app.status == "pending_admin_review":
            app.status = "new"
        await app.save()
        count += 1
    return {"message": f"Successfully unlocked {count} applications", "count": count}


@router.post("/admin/clear-all")
async def admin_clear_all_pending(
    user: User = Depends(require_role(AppRole.admin))
):
    """Admin rejects/removes ALL pending resume requests at once."""
    pending_apps = await Application.find(
        Application.resume_requested_by_hr == True,
        Application.resume_unlocked_by_admin == False
    ).to_list()
    count = 0
    for app in pending_apps:
        app.resume_requested_by_hr = False
        app.unlock_requested_at = None
        await app.save()
        count += 1
    return {"message": f"Successfully cleared {count} pending requests", "count": count}


@router.get("/resume-preview/{application_id}")
async def preview_resume(
    application_id: UUID,
    token: Optional[str] = None,
    current_user: User = Depends(get_optional_user)
):
    """HR previews an approved resume in the browser."""
    user = current_user
    if not user and token:
        try:
            from app.auth_utils import get_current_user
            user = await get_current_user(token)
        except:
            user = None

    if not user or (user.role != AppRole.hr and user.role != AppRole.admin):
        raise HTTPException(status_code=401, detail="Unauthorized")

    app = await Application.find_one(Application.id == application_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    job = await Job.find_one(Job.id == app.job_id)

    # ── AUTHORIZATION: manager can preview teammate resumes ──
    if not job:
        raise HTTPException(status_code=403, detail="Not authorized to view this resume")
    if job.created_by != user.id and user.role != AppRole.admin:
        if not user.company_id:
            raise HTTPException(status_code=403, detail="Not authorized to view this resume")
        job_creator = await User.find_one(User.id == job.created_by)
        if not job_creator or job_creator.company_id != user.company_id:
            raise HTTPException(status_code=403, detail="Not authorized to view this resume")
        org_user = await OrganizationUser.find_one(
            OrganizationUser.user_id == user.id,
            OrganizationUser.company_id == user.company_id
        )
        if not org_user or org_user.company_role != "manager":
            raise HTTPException(status_code=403,
                detail="Only hiring managers can preview teammate resumes")

    if not app.resume_unlocked_by_admin:
        raise HTTPException(status_code=403, detail="Resume access not yet approved by Admin")

    if not app.resume_url:
        raise HTTPException(status_code=404, detail="Resume file not found")

    file_path = app.resume_url.lstrip("/")
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Physical resume file missing on server")

    return FileResponse(
        file_path,
        media_type="application/pdf",
        headers={"Content-Type": "application/pdf", "Content-Disposition": "inline"}
    )


@router.get("/pending-count")
async def get_pending_resume_count(
    user: User = Depends(require_role(AppRole.hr))
):
    """Returns pending resume requests for this HR user."""
    count = await Application.find(
        Application.requested_by_hr_id == user.id,
        Application.resume_requested_by_hr == True,
        Application.resume_unlocked_by_admin == False,
    ).count()
    return {"pending_count": count}