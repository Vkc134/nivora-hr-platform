from datetime import datetime
from typing import Optional, List, Union
from uuid import UUID
import re
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from app.models import User, Job, Application, AppRole, Company, Profile
from app.schemas import JobCreate, JobUpdate, JobOut, CompanyOut, JobPublicView
from app.auth_utils import get_current_user, get_optional_user, require_role, get_user_role
from app.audit_utils import log_action

from app.notify_utils import notify_all_users
from app.models import NotificationType
from app.services.match_engine import calculate_ai_match_score

router = APIRouter()

@router.get("", response_model=Union[List[JobOut], List[JobPublicView]])
async def list_jobs(
    status: Optional[str] = Query(None),
    department: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    skip: int = 0,
    limit: int = 50,
    current_user: User = Depends(get_current_user),
):
    # Base query for platform safety
    query = Job.find({"$or": [{"is_active": True}, {"is_active": {"$exists": False}}]})

    # Strict filtering for candidates (Student/Jobseeker)
    is_candidate = current_user.role in (AppRole.student, AppRole.jobseeker)
    
    if is_candidate:
        # Candidates ONLY see active, non-expired jobs
        query = query.find(Job.status == "active")
        now = datetime.utcnow()
        query = query.find({
            "$or": [
                {"deadline": {"$gt": now}},
                {"deadline": {"$exists": False}},
                {"deadline": None}
            ]
        })
    elif status:
        query = query.find(Job.status == status)
    else:
        query = query.find(Job.status == "active")

    if department:
        query = query.find(Job.department == department)

    # Simple regex search for title (be aware of performance on large datasets)
    if search:
        query = query.find({"title": {"$regex": search, "$options": "i"}})

    jobs = await query.sort(-Job.created_at).skip(skip).limit(limit).to_list()

    # Fetch caller's profile ONCE (only for student / jobseeker)
    caller_profile: Optional[Profile] = None
    is_candidate = current_user.role in (AppRole.student, AppRole.jobseeker)
    if is_candidate:
        try:
            caller_profile = await Profile.find_one(Profile.user_id == current_user.id)
        except Exception:
            caller_profile = None

    result = []
    for job in jobs:
        count = await Application.find(Application.job_id == job.id).count()

        company = None
        if job.company_id:
            company = await Company.find_one(Company.id == job.company_id)

        job_out = JobOut.model_validate(job)
        job_out.applicant_count = count
        if company:
            job_out.company = CompanyOut.model_validate(company)

        if is_candidate:
            # 1. AI Match Score
            score = calculate_ai_match_score(caller_profile, job)
            job_out.ai_match_score = score
            
            # 2. Check if already applied
            has_applied = await Application.find(
                Application.job_id == job.id,
                Application.user_id == current_user.id
            ).count() > 0
            job_out.has_applied = has_applied

            # 3. Sanitize description
            real_name = (company.name if company else job.company_name) or ""
            if real_name:
                job_out.description = re.sub(re.escape(real_name), "the employer", job_out.description, flags=re.IGNORECASE)
            
            # 4. Mask Company Name
            job_out.company_name = "Confidential Employer"
            
            # 5. Convert to Hardened Public View
            result.append(JobPublicView.model_validate(job_out, from_attributes=True))
        else:
            result.append(job_out)

    return result


@router.get("/my", response_model=List[JobOut])
async def list_my_jobs(
    user: User = Depends(require_role(AppRole.hr, AppRole.admin)),
):
    jobs = await Job.find(Job.created_by == user.id).sort(-Job.created_at).to_list()
    
    result = []
    for job in jobs:
        count = await Application.find(Application.job_id == job.id).count()
        company = None
        if job.company_id:
            company = await Company.find_one(Company.id == job.company_id)

        job_out = JobOut.model_validate(job)
        job_out.applicant_count = count
        if company:
            job_out.company = CompanyOut.model_validate(company)
        result.append(job_out)
    return result


@router.get("/{job_id}", response_model=Union[JobOut, JobPublicView])
async def get_job(
    job_id: UUID,
    current_user: User = Depends(get_current_user),
):
    job = await Job.find_one(Job.id == job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    is_candidate = current_user.role in (AppRole.student, AppRole.jobseeker)
    if is_candidate:
        now = datetime.utcnow()
        is_expired = job.deadline and job.deadline < now
        if job.status != "active" or not job.is_active or is_expired:
            raise HTTPException(status_code=404, detail="Job is no longer available")

    count = await Application.find(Application.job_id == job.id).count()
    company = None
    if job.company_id:
        company = await Company.find_one(Company.id == job.company_id)

    job_out = JobOut.model_validate(job)
    job_out.applicant_count = count
    if company:
        job_out.company = CompanyOut.model_validate(company)

    is_candidate = current_user.role in (AppRole.student, AppRole.jobseeker)
    if is_candidate:
        # 1. AI Match Score
        try:
            profile = await Profile.find_one(Profile.user_id == current_user.id)
            score = calculate_ai_match_score(profile, job)
            job_out.ai_match_score = score
        except Exception:
            pass

        # 2. Check if already applied
        has_applied = await Application.find(
            Application.job_id == job.id,
            Application.user_id == current_user.id
        ).count() > 0
        job_out.has_applied = has_applied

        # 2. Sanitization & Masking
        real_name = (company.name if company else job.company_name) or ""
        if real_name:
            job_out.description = re.sub(re.escape(real_name), "the employer", job_out.description, flags=re.IGNORECASE)

        job_out.company_name = "Confidential Employer"
        
        # 3. Return Hardened View
        return JobPublicView.model_validate(job_out, from_attributes=True)

    return job_out


@router.post("", response_model=JobOut)
async def create_job(
    data: JobCreate,
    request: Request,
    user: User = Depends(require_role(AppRole.hr, AppRole.admin)),
):
    job = Job(**data.model_dump(), created_by=user.id)
    await job.insert()
    
    await log_action(
        user_id=user.id,
        action_type="JOB_CREATED",
        entity_type="JOB",
        entity_id=job.id,
        request=request
    )
    
    # Notify all users about new job
    await notify_all_users(
        title="New Job Opportunity!",
        message=f"{job.title} has just been posted. Check it out!",
        notif_type=NotificationType.workflow,
        action_url=f"/dashboard/jobs/{job.id}",
        exclude_user_id=user.id
    )
    
    return JobOut.model_validate(job)


@router.put("/{job_id}", response_model=JobOut)
async def update_job(
    job_id: UUID,
    data: JobUpdate,
    request: Request,
    user: User = Depends(require_role(AppRole.hr, AppRole.admin)),
):
    job = await Job.find_one(Job.id == job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    if job.created_by != user.id and user.role != AppRole.admin:
        raise HTTPException(status_code=403, detail="Not authorized")

    update_data = data.model_dump(exclude_unset=True)
    with open("debug.log", "a") as f:
        f.write(f"UPDATE DATA: {update_data}\n")
    for key, value in update_data.items():
        setattr(job, key, value)

    await job.save()
    
    await log_action(
        user_id=user.id,
        action_type="JOB_UPDATED",
        entity_type="JOB",
        entity_id=job.id,
        request=request
    )
    
    return JobOut.model_validate(job)


@router.delete("/{job_id}")
async def delete_job(
    job_id: UUID,
    request: Request,
    user: User = Depends(require_role(AppRole.hr, AppRole.admin)),
):
    job = await Job.find_one(Job.id == job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    if job.created_by != user.id and user.role != AppRole.admin:
        raise HTTPException(status_code=403, detail="Not authorized")

    await job.delete()
    
    await log_action(
        user_id=user.id,
        action_type="JOB_DELETED",
        entity_type="JOB",
        entity_id=job.id,
        request=request
    )
    
    return {"detail": "Job deleted"}
