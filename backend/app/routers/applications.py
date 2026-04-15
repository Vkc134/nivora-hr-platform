from typing import List, Optional
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, Request, BackgroundTasks, UploadFile, File, Form
from app.models import User, Application, Job, AppRole, Profile, ApplicationStageHistory
from app.schemas import ApplicationCreate, ApplicationUpdate, ApplicationOut, JobOut, UserOut, ApplicationStageHistoryOut
from app.auth_utils import get_current_user, require_role
from app.audit_utils import log_action
from app.services.email_service import send_email
from app.notify_utils import broadcast_notification
from app.models import NotificationType
from app.services.match_engine import calculate_ai_match_score
from app.services.resume_parser import parse_resume
import os
import shutil

router = APIRouter()

@router.get("/my", response_model=List[ApplicationOut])
async def my_applications(user: User = Depends(get_current_user)):
    apps = await Application.find(Application.user_id == user.id).sort(-Application.created_at).to_list()
    
    result = []
    for app in apps:
        job = await Job.find_one(Job.id == app.job_id)
        
        app_out = ApplicationOut.model_validate(app)
        if job:
            app_out.job = JobOut.model_validate(job)
        app_out.user = UserOut.model_validate(user)
        result.append(app_out)
    return result


@router.get("/job/{job_id}", response_model=List[ApplicationOut])
async def job_applications(
    job_id: UUID,
    user: User = Depends(require_role(AppRole.hr, AppRole.admin)),
):
    job = await Job.find_one(Job.id == job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    if job.created_by != user.id and user.role != AppRole.admin:
        raise HTTPException(status_code=403, detail="Not authorized")

    apps = await Application.find(Application.job_id == job_id).sort(-Application.created_at).to_list()

    result = []
    for app in apps:
        applicant = await User.find_one(User.id == app.user_id)
        
        app_out = ApplicationOut.model_validate(app)
        app_out.job = JobOut.model_validate(job)
        if applicant:
            app_out.user = UserOut.model_validate(applicant)
        result.append(app_out)
    return result


@router.get("/{app_id}", response_model=ApplicationOut)
async def get_application(
    app_id: UUID,
    user: User = Depends(get_current_user),
):
    app = await Application.find_one(Application.id == app_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    # Access control: only applicant, job creator HR, or admin
    job = await Job.find_one(Job.id == app.job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Relational job data missing")

    is_owner = app.user_id == user.id
    is_hr = job.created_by == user.id and user.role == AppRole.hr
    is_admin = user.role == AppRole.admin

    if not (is_owner or is_hr or is_admin):
        raise HTTPException(status_code=403, detail="Access denied to this application")

    applicant = await User.find_one(User.id == app.user_id)
    
    app_out = ApplicationOut.model_validate(app)
    app_out.job = JobOut.model_validate(job)
    if applicant:
        app_out.user = UserOut.model_validate(applicant)
        
    return app_out


@router.post("", response_model=ApplicationOut)
async def apply_to_job(
    data: ApplicationCreate,
    request: Request,
    background_tasks: BackgroundTasks,
    user: User = Depends(get_current_user),
):
    job = await Job.find_one(Job.id == data.job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    existing = await Application.find_one(
        Application.user_id == user.id,
        Application.job_id == data.job_id
    )
    if existing:
        raise HTTPException(status_code=400, detail="Already applied to this job")

    # --- 1) Fetch Profile & Calculate AI Match ---
    profile = await Profile.find_one(Profile.user_id == user.id)
    score = calculate_ai_match_score(profile, job) if profile else 0
    
    # --- 2) Decision Logic (Hybrid System) ---
    if score >= 80:
        initial_status = "new"
    elif score >= 50:
        initial_status = "pending_admin_review"
    else:
        initial_status = "auto_rejected"

    # Get resume_url from data or profile
    resume_url = data.resume_url
    if not resume_url and profile:
        resume_url = profile.resume_url

    app = Application(
        job_id=data.job_id,
        user_id=user.id,
        cover_letter=data.cover_letter,
        resume_url=resume_url,
        match_score=score,
        status=initial_status
    )
    await app.insert()

    # Create initial stage history
    history = ApplicationStageHistory(
        application_id=app.id,
        from_stage="none",
        to_stage=initial_status,
        changed_by_user_id=user.id,
        changed_by_role=user.role,
        reason="Initial application Match Score: {}%".format(score)
    )
    await history.insert()
    
    # --- 3) Notification & Email Flow (Non-Blocking) ---
    
    # Common Emails
    user_name = profile.full_name if profile and profile.full_name else "Candidate"
    # Notify HR Regardless of initial decision
    if job.created_by:
        await broadcast_notification(
            user_id=job.created_by,
            title="New Candidate Application",
            message=f"A candidate (Match: {score}%) applied for your job '{job.title}'.",
            notif_type=NotificationType.transactional,
            action_url="/dashboard/candidates"
        )
        # Email HR
        hr_user = await User.find_one(User.id == job.created_by)
        if hr_user:
            background_tasks.add_task(
                send_email,
                to_email=hr_user.email,
                subject=f"New Applicant for {job.title}",
                body=f"Hi,\n\nA new candidate has matched {score}% for your job: {job.title}.\n\nLog in to review: http://localhost:8080/dashboard/candidates",
                template_name="hr_new_candidate"
            )

    if initial_status == "new":
        # Notify Student (Shortlisted)
        await broadcast_notification(
            user_id=user.id,
            title="Application Shortlisted! 🚀",
            message=f"Your application for '{job.title}' passed the AI screening and is now with HR.",
            notif_type=NotificationType.engagement,
            action_url="/dashboard/applications"
        )
        # Email Candidate (Shortlisted)
        background_tasks.add_task(
            send_email,
            to_email=user.email,
            subject=f"Application Shortlisted: {job.title}",
            body=f"Congratulations {user_name}!\n\nYour application for '{job.title}' passed our initial AI screening and is now visible to the HR. Good luck!",
            user_id=user.id,
            template_name="app_shortlisted"
        )

    elif initial_status == "pending_admin_review":
        # Notify Student (Review)
        await broadcast_notification(
            user_id=user.id,
            title="Application Received",
            message=f"Your application for '{job.title}' is being reviewed by our team.",
            notif_type=NotificationType.workflow,
            action_url="/dashboard/applications"
        )
        # Email Candidate (Review Phase)
        background_tasks.add_task(
            send_email,
            to_email=user.email,
            subject=f"Application Under Review: {job.title}",
            body=f"Hi {user_name},\n\nYour application for '{job.title}' has been received and matches our criteria. It is currently undergoing a final review by our administrative team.",
            user_id=user.id,
            template_name="app_review"
        )
        # Notify Admins (Live)
        from app.notify_utils import notify_admins
        await notify_admins(
            title="Action Required: Manual Review",
            message=f"Candidate {user_name} requires review for '{job.title}'.",
            notif_type=NotificationType.transactional,
            action_url="/dashboard/hr-approvals"
        )
        # Email Admin
        admin_email = os.getenv("SMTP_USER") # Use SMTP_USER or specific admin contact
        background_tasks.add_task(
            send_email,
            to_email=admin_email,
            subject="Action Required: Manual Candidate Review",
            body=f"Admin Attention,\n\nCandidate {user_name} (Score: {score}%) requires manual review for the role '{job.title}'.\n\nAdmin Panel: http://localhost:8080/dashboard/resume-requests",
            template_name="admin_review_alert"
        )

    else: # auto_rejected
        # Notify Student (Rejected)
        await broadcast_notification(
            user_id=user.id,
            title="Application Update",
            message=f"We've reached a decision on your '{job.title}' application.",
            notif_type=NotificationType.workflow,
            action_url="/dashboard/applications"
        )
        # Email Candidate (Closed)
        background_tasks.add_task(
            send_email,
            to_email=user.email,
            subject=f"Update Regarding Your Application: {job.title}",
            body=f"Hi {user_name},\n\nThank you for applying for '{job.title}'. We reviewed your profile, and unfortunately, we will not be moving forward with your application at this time.",
            user_id=user.id,
            template_name="app_rejected"
        )


    await log_action(
        user_id=user.id,
        action_type="JOB_APPLIED",
        entity_type="APPLICATION",
        entity_id=app.id,
        request=request
    )
    
    # Restore full object validation for frontend response
    app_out = ApplicationOut.model_validate(app)
    app_out.job = JobOut.model_validate(job)
    app_out.user = UserOut.model_validate(user)
    
    return app_out


@router.post("/with-resume", response_model=ApplicationOut)
async def apply_to_job_with_resume(
    request: Request,
    background_tasks: BackgroundTasks,
    job_id: UUID = Form(...),
    cover_letter: Optional[str] = Form(None),
    resume_file: Optional[UploadFile] = File(None),
    user: User = Depends(get_current_user),
):
    """
    Apply for a job, optionally uploading a new resume.
    If a resume is uploaded:
      - It is saved to uploads/resumes/
      - It is parsed to extract skills, experience, and education
      - The user's Profile is updated with the parsed data
      - The match score is recalculated from the updated profile
    """
    job = await Job.find_one(Job.id == job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    existing = await Application.find_one(
        Application.user_id == user.id,
        Application.job_id == job_id
    )
    if existing:
        raise HTTPException(status_code=400, detail="Already applied to this job")

    # --- 1) Fetch Profile ---
    profile = await Profile.find_one(Profile.user_id == user.id)

    # --- 2) Handle optional resume upload + parse ---
    resume_url = profile.resume_url if profile else None
    temp_profile_data = None

    if resume_file and resume_file.filename:
        try:
            os.makedirs("uploads/resumes", exist_ok=True)
            file_ext = os.path.splitext(resume_file.filename)[1]
            # Use unique name for application-specific resume to avoid overwriting default
            from datetime import datetime
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            file_name = f"app_resume_{user.id}_{timestamp}{file_ext}"
            file_path = os.path.join("uploads/resumes", file_name)

            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(resume_file.file, buffer)

            # Parse resume but DO NOT update profile
            parsed = parse_resume(file_path)
            
            # Create a virtual profile for matching purposes
            if profile:
                temp_profile_data = profile.model_dump()
                # Merge parsed info into virtual profile
                if parsed.get("skills"):
                    temp_profile_data["skills"] = list(dict.fromkeys((profile.skills or []) + parsed["skills"]))
                if parsed.get("experience_years") and parsed["experience_years"] > 0:
                    temp_profile_data["experience_years"] = parsed["experience_years"]
                if parsed.get("education"):
                    temp_profile_data["education"] = parsed["education"]
                if parsed.get("location"):
                    temp_profile_data["location"] = parsed["location"]
            
            resume_url = f"/uploads/resumes/{file_name}"
        except Exception as e:
            print(f"[apply_with_resume] Resume processing warning: {e}")

    # --- 3) Calculate match score ---
    # Use temporary virtual profile if available, otherwise use real profile
    score_source = temp_profile_data if temp_profile_data else profile
    score = calculate_ai_match_score(score_source, job) if score_source else 0

    # --- 4) Determine status ---
    if score >= 80:
        initial_status = "new"
    elif score >= 50:
        initial_status = "pending_admin_review"
    else:
        initial_status = "auto_rejected"

    # --- 5) Create Application ---
    app = Application(
        job_id=job_id,
        user_id=user.id,
        cover_letter=cover_letter,
        resume_url=resume_url,
        match_score=score,
        status=initial_status
    )
    await app.insert()

    # Create initial stage history
    history = ApplicationStageHistory(
        application_id=app.id,
        from_stage="none",
        to_stage=initial_status,
        changed_by_user_id=user.id,
        changed_by_role=user.role,
        reason="Initial application with new resume. Match Score: {}%".format(score)
    )
    await history.insert()

    # --- 6) Notifications & Emails (same as standard apply) ---
    user_name = profile.full_name if profile and profile.full_name else "Candidate"

    if initial_status == "new":
        # Notify Student
        await broadcast_notification(
            user_id=user.id,
            title="Application Shortlisted! 🚀",
            message=f"Your application for '{job.title}' is moving forward. HR will be notified.",
            notif_type=NotificationType.engagement,
            action_url="/dashboard/applications"
        )
        background_tasks.add_task(
            send_email, to_email=user.email,
            subject=f"Application Shortlisted: {job.title}",
            body=f"Congratulations {user_name}!\n\nYour application for '{job.title}' passed our initial AI screening and is now visible to the HR. Good luck!",
            user_id=user.id, template_name="app_shortlisted"
        )
        if job.created_by:
            await broadcast_notification(
                user_id=job.created_by, title="New Qualified Candidate",
                message=f"A new talent ({score}%) applied for your job '{job.title}'.",
                notif_type=NotificationType.transactional, action_url="/dashboard/candidates"
            )
    elif initial_status == "pending_admin_review":
        # Notify Student
        await broadcast_notification(
            user_id=user.id,
            title="Application Sent",
            message=f"Your application for '{job.title}' is under review.",
            notif_type=NotificationType.workflow,
            action_url="/dashboard/applications"
        )
        # Notify Admins
        from app.notify_utils import notify_admins
        await notify_admins(
            title="Resume Review Alert",
            message=f"A new candidate requires review for '{job.title}'.",
            notif_type=NotificationType.transactional,
            action_url="/dashboard/resume-requests"
        )
        background_tasks.add_task(
            send_email, to_email=user.email,
            subject=f"Application Under Review: {job.title}",
            body=f"Hi {user_name},\n\nYour application for '{job.title}' is currently undergoing a final review.",
            user_id=user.id, template_name="app_review"
        )
    else:
        # Notify Student
        await broadcast_notification(
            user_id=user.id,
            title="Application Update",
            message="We have an update regarding your recent application.",
            notif_type=NotificationType.workflow,
            action_url="/dashboard/applications"
        )
        background_tasks.add_task(
            send_email, to_email=user.email,
            subject=f"Update Regarding Your Application: {job.title}",
            body=f"Hi {user_name},\n\nThank you for applying for '{job.title}'. We will not be moving forward at this time.",
            user_id=user.id, template_name="app_rejected"
        )


    await log_action(
        user_id=user.id, action_type="JOB_APPLIED_WITH_RESUME",
        entity_type="APPLICATION", entity_id=app.id, request=request
    )

    app_out = ApplicationOut.model_validate(app)
    app_out.job = JobOut.model_validate(job)
    app_out.user = UserOut.model_validate(user)
    return app_out


@router.put("/{app_id}", response_model=ApplicationOut)
async def update_application(
    app_id: UUID,
    data: ApplicationUpdate,
    request: Request,
    background_tasks: BackgroundTasks,
    user: User = Depends(require_role(AppRole.hr, AppRole.admin)),
):
    app = await Application.find_one(Application.id == app_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    job = await Job.find_one(Job.id == app.job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    if job.created_by != user.id and user.role != AppRole.admin:
        raise HTTPException(status_code=403, detail="Not authorized")

    old_status = app.status
    if data.status:
        app.status = data.status
    
    await app.save()
    
    # Record stage change
    if data.status and data.status != old_status:
        history = ApplicationStageHistory(
            application_id=app.id,
            from_stage=old_status,
            to_stage=data.status,
            changed_by_user_id=user.id,
            changed_by_role=user.role,
            reason="Manual status update by {}".format(user.role)
        )
        await history.insert()
    
    await log_action(
        user_id=user.id,
        action_type="APPLICATION_STATUS_UPDATED",
        entity_type="APPLICATION",
        entity_id=app.id,
        request=request
    )

    # Notify student about status update
    if data.status and data.status != old_status:
        await broadcast_notification(
            user_id=app.user_id,
            title="Application Status Updated",
            message=f"Your application for '{job.title}' is now: {data.status}",
            notif_type=NotificationType.workflow,
            action_url="/dashboard/applications"
        )
        # Send Status Update Email
        applicant_user = await User.find_one(User.id == app.user_id)
        if applicant_user:
            background_tasks.add_task(
                send_email,
                to_email=applicant_user.email,
                subject=f"Status Update: {job.title}",
                body=f"Hi,\n\nThe status of your application for '{job.title}' has been updated to: {app.status}.\n\nLog in to your dashboard to see more details.",
                user_id=applicant_user.id,
                template_name="status_update"
            )

    applicant = await User.find_one(User.id == app.user_id)
    
    app_out = ApplicationOut.model_validate(app)
    app_out.job = JobOut.model_validate(job)
    if applicant:
        app_out.user = UserOut.model_validate(applicant)
        
    return app_out


@router.delete("/{app_id}")
async def delete_application(
    app_id: UUID,
    request: Request,
    user: User = Depends(get_current_user),
):
    app = await Application.find_one(Application.id == app_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    # Only the applicant or an admin can delete/withdraw the application
    if app.user_id != user.id and user.role != AppRole.admin:
        raise HTTPException(status_code=403, detail="Not authorized to delete this application")

    await app.delete()

    await log_action(
        user_id=user.id,
        action_type="APPLICATION_DELETED",
        entity_type="APPLICATION",
        entity_id=app.id,
        request=request
    )

    return {"detail": "Application withdrawn successfully"}
@router.get("/{app_id}/history", response_model=List[ApplicationStageHistoryOut])
async def get_application_history(
    app_id: UUID,
    user: User = Depends(get_current_user),
):
    app = await Application.find_one(Application.id == app_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    # Access control: only applicant, job creator HR, or admin
    job = await Job.find_one(Job.id == app.job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Relational job data missing")

    is_owner = app.user_id == user.id
    is_hr = job.created_by == user.id and user.role == AppRole.hr
    is_admin = user.role == AppRole.admin

    if not (is_owner or is_hr or is_admin):
        raise HTTPException(status_code=403, detail="Access denied")

    history = await ApplicationStageHistory.find(ApplicationStageHistory.application_id == app_id).sort("-created_at").to_list()
    return history
