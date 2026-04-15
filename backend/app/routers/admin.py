from fastapi import APIRouter, Depends, HTTPException, Query
from app.models import (
    User, Profile, Job, Application, Promotion, CMSPage, CMSAsset, 
    AppRole, AuditLog, LoginAttempt, ApiKey, Webinar, ProjectTask
)
from app.schemas import (
    WebinarOut, WebinarCreate, WebinarUpdate,
    ProjectTaskOut, ProjectTaskCreate, ProjectTaskUpdate,
    UserOut, ProfileOut
)
from app.auth_utils import get_current_user, require_role
from uuid import UUID
from datetime import datetime
from typing import List, Optional
from beanie.operators import In

router = APIRouter()

# Analytics moved to analytics.py for better consolidation


@router.get("/logs/security")
async def get_security_logs(user: User = Depends(require_role(AppRole.admin))):
    return await LoginAttempt.find().sort(-LoginAttempt.timestamp).limit(50).to_list()

@router.get("/promotions")
async def list_promotions(user: User = Depends(require_role(AppRole.hr, AppRole.admin))):
    if user.role == AppRole.admin:
        return await Promotion.find_all().to_list()
    
    my_jobs = await Job.find(Job.created_by == user.id).to_list()
    job_ids = [j.id for j in my_jobs]
    return await Promotion.find(In(Promotion.job_id, job_ids)).to_list()

@router.post("/promotions")
async def create_promotion(
    job_id: UUID, plan_type: str, price: float,
    user: User = Depends(require_role(AppRole.hr, AppRole.admin))
):
    promo = Promotion(
        job_id=job_id,
        plan_type=plan_type,
        price=price,
        start_date=datetime.utcnow(),
        end_date=datetime.utcnow() # plus some days logic
    )
    await promo.insert()
    return promo

# --- Webinar Management ---

@router.get("/webinars", response_model=List[WebinarOut])
async def admin_list_webinars(
    user: User = Depends(require_role(AppRole.admin))
):
    return await Webinar.find_all().sort(-Webinar.created_at).to_list()

@router.post("/webinars", response_model=WebinarOut)
async def admin_create_webinar(
    data: WebinarCreate,
    user: User = Depends(require_role(AppRole.admin))
):
    webinar = Webinar(**data.model_dump(), created_by=user.id)
    await webinar.insert()
    return webinar

@router.put("/webinars/{webinar_id}", response_model=WebinarOut)
async def admin_update_webinar(
    webinar_id: UUID,
    data: WebinarUpdate,
    user: User = Depends(require_role(AppRole.admin))
):
    webinar: Optional[Webinar] = await Webinar.find_one(Webinar.id == webinar_id)
    if not webinar:
        raise HTTPException(status_code=404, detail="Webinar not found")
    
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(webinar, key, value)
    
    webinar.updated_at = datetime.utcnow()
    await webinar.save()
    return webinar

@router.delete("/webinars/{webinar_id}")
async def admin_delete_webinar(
    webinar_id: UUID,
    user: User = Depends(require_role(AppRole.admin))
):
    webinar = await Webinar.find_one(Webinar.id == webinar_id)
    if not webinar:
        raise HTTPException(status_code=404, detail="Webinar not found")
    
    await webinar.delete()
    return {"status": "ok"}

# --- Project Task Management ---

@router.get("/tasks", response_model=List[ProjectTaskOut])
async def admin_list_tasks(
    user: User = Depends(require_role(AppRole.admin))
):
    return await ProjectTask.find_all().sort(-ProjectTask.created_at).to_list()

@router.post("/tasks", response_model=ProjectTaskOut)
async def admin_create_task(
    data: ProjectTaskCreate,
    user: User = Depends(require_role(AppRole.admin))
):
    task = ProjectTask(**data.model_dump(), created_by=user.id)
    await task.insert()
    return task

@router.put("/tasks/{task_id}", response_model=ProjectTaskOut)
async def admin_update_task(
    task_id: UUID,
    data: ProjectTaskUpdate,
    user: User = Depends(require_role(AppRole.admin))
):
    task: Optional[ProjectTask] = await ProjectTask.find_one(ProjectTask.id == task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(task, key, value)
    
    task.updated_at = datetime.utcnow()
    await task.save()
    return task

@router.delete("/tasks/{task_id}")
async def admin_delete_task(
    task_id: UUID,
    user: User = Depends(require_role(AppRole.admin))
):
    task = await ProjectTask.find_one(ProjectTask.id == task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    await task.delete()
    return {"status": "ok"}

from fastapi import BackgroundTasks
import os
from app.services.email_service import send_email

@router.get("/test-email")
async def test_email(
    background_tasks: BackgroundTasks,
    user: User = Depends(require_role(AppRole.admin))
):
    """Sends a test email to the configured SMTP user."""
    to_email = os.getenv("SMTP_USER")
    if not to_email:
        raise HTTPException(status_code=500, detail="SMTP_USER not configured in .env")
    
    background_tasks.add_task(
        send_email,
        to_email=to_email,
        subject="Nexzibyte - SMTP Test",
        body=f"Hello,\n\nThis is a test email from your Nexzibyte platform to verify SMTP configuration.\n\nTimestamp: {datetime.utcnow()}",
        user_id=user.id,
        template_name="admin_test"
    )
    
    return {"message": f"Test email queued for {to_email}"}

# --- User Management Extensions ---

@router.get("/users/students", response_model=List[UserOut])
async def list_students(user: User = Depends(require_role(AppRole.admin))):
    students = await User.find(User.role == AppRole.student).to_list()
    res = []
    for u in students:
        profile = await Profile.find_one(Profile.user_id == u.id)
        res.append(UserOut(
            id=u.id,
            email=u.email,
            role=u.role,
            is_approved=u.is_approved,
            profile=ProfileOut.model_validate(profile) if profile else None
        ))
    return res

@router.get("/users/job-seekers", response_model=List[UserOut])
async def list_job_seekers(user: User = Depends(require_role(AppRole.admin))):
    seekers = await User.find(User.role == AppRole.jobseeker).to_list()
    res = []
    for u in seekers:
        profile = await Profile.find_one(Profile.user_id == u.id)
        res.append(UserOut(
            id=u.id,
            email=u.email,
            role=u.role,
            is_approved=u.is_approved,
            profile=ProfileOut.model_validate(profile) if profile else None
        ))
    return res

@router.get("/users/hr", response_model=List[UserOut])
async def list_hr_accounts(user: User = Depends(require_role(AppRole.admin))):
    hrs = await User.find(User.role == AppRole.hr).to_list()
    res = []
    for u in hrs:
        profile = await Profile.find_one(Profile.user_id == u.id)
        res.append(UserOut(
            id=u.id,
            email=u.email,
            role=u.role,
            is_approved=u.is_approved,
            profile=ProfileOut.model_validate(profile) if profile else None
        ))
    return res

# --- HR Approval System ---

@router.get("/hr/pending")
async def list_pending_hr(user: User = Depends(require_role(AppRole.admin))):
    """Returns HR users awaiting approval."""
    pending = await User.find(User.role == AppRole.hr, User.is_approved == False).to_list()
    res = []
    for h in pending:
        profile = await Profile.find_one(Profile.user_id == h.id)
        res.append({
            "id": h.id,
            "email": h.email,
            "full_name": profile.full_name if profile else "Unknown",
            "company_name": profile.current_company if profile else "Unknown",
            "created_at": h.created_at
        })
    return res

@router.patch("/hr/{hr_id}/approve")
async def approve_hr(hr_id: UUID, user: User = Depends(require_role(AppRole.admin))):
    hr = await User.find_one(User.id == hr_id)
    if not hr:
        raise HTTPException(status_code=404, detail="HR user not found")
    hr.is_approved = True
    await hr.save()
    return {"status": "ok"}

@router.patch("/hr/{hr_id}/reject")
async def reject_hr(hr_id: UUID, user: User = Depends(require_role(AppRole.admin))):
    hr = await User.find_one(User.id == hr_id)
    if not hr:
        raise HTTPException(status_code=404, detail="HR user not found")
    await hr.delete()
    return {"status": "ok"}
