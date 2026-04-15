from fastapi import APIRouter, Depends, HTTPException, Query, Request, File, UploadFile, Form
from app.models import User, Webinar, WebinarRegistration, AppRole, NotificationType, Profile
from app.schemas.webinar import (
    WebinarOut, WebinarCreate, WebinarUpdate, 
    WebinarRegistrationOut, PPTSubmission, ReviewSubmission,
    WebinarAttendeeOut
)
from app.schemas.user import UserOut # Added missing import
from app.auth_utils import get_current_user, require_role
from app.audit_utils import log_action
from uuid import UUID
from datetime import datetime
from typing import List, Optional
from beanie.operators import In

import os
import shutil
from app.notify_utils import notify_all_users, notify_admins, broadcast_notification

router = APIRouter()

@router.get("", response_model=List[WebinarOut])
async def list_webinars(
    event_type: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    only_upcoming: bool = Query(True)
):
    query = Webinar.find()
    if event_type:
        query = query.find(Webinar.event_type == event_type)
    if category:
        query = query.find(Webinar.category == category)
    if only_upcoming:
        query = query.find(Webinar.start_datetime >= datetime.utcnow())
    
    # Only show published or completed webinars to users, admins see all
    # For now, let's just return what matches query
    return await query.sort(+Webinar.start_datetime).to_list()

@router.post("", response_model=WebinarOut)
async def create_webinar(
    data: WebinarCreate,
    request: Request,
    user: User = Depends(require_role(AppRole.admin))
):
    webinar = Webinar(**data.model_dump(), created_by=user.id)
    await webinar.insert()
    
    await log_action(
        user_id=user.id,
        action_type="WEBINAR_CREATED",
        entity_type="WEBINAR",
        entity_id=webinar.id,
        request=request
    )
    
    # Notify everyone about new webinar if published
    if webinar.status == "published":
        await notify_all_users(
            title="New Tecktal Scheduled!",
            message=f"Join us for '{webinar.title}' with {webinar.speaker_name}.",
            notif_type=NotificationType.engagement,
            action_url=f"/dashboard/webinars"
        )
        
    return webinar

@router.put("/{webinar_id}", response_model=WebinarOut)
async def update_webinar(
    webinar_id: UUID,
    data: WebinarUpdate,
    request: Request,
    user: User = Depends(require_role(AppRole.admin))
):
    webinar = await Webinar.find_one(Webinar.id == webinar_id)
    if not webinar:
        raise HTTPException(status_code=404, detail="Webinar not found")
    
    old_status = webinar.status
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(webinar, key, value)
    
    await webinar.save()
    
    await log_action(
        user_id=user.id,
        action_type="WEBINAR_UPDATED",
        entity_type="WEBINAR",
        entity_id=webinar.id,
        request=request
    )
    
    # Notify if status changed to published
    if webinar.status == "published" and old_status != "published":
        await notify_all_users(
            title="New Webinar Announcement",
            message=f"Registration is now open for '{webinar.title}'.",
            notif_type=NotificationType.engagement,
            action_url="/dashboard/webinars"
        )
        
    return webinar

@router.post("/{webinar_id}/register", response_model=WebinarRegistrationOut)
async def register_for_webinar(
    webinar_id: UUID,
    request: Request,
    ppt_url: Optional[str] = Query(None),
    user: User = Depends(get_current_user)
):
    webinar = await Webinar.find_one(Webinar.id == webinar_id)
    if not webinar:
        raise HTTPException(status_code=404, detail="Webinar not found")
    
    # Check if already registered
    existing = await WebinarRegistration.find_one(
        WebinarRegistration.webinar_id == webinar_id,
        WebinarRegistration.user_id == user.id
    )
    if existing:
        if existing.submission_status == "rejected":
            raise HTTPException(status_code=400, detail="Your previous submission for this TechTalk was rejected. You cannot re-apply.")
        return existing

    if webinar.max_capacity and webinar.registered_count >= webinar.max_capacity:
        raise HTTPException(status_code=400, detail="Webinar is full")

    registration = WebinarRegistration(
        webinar_id=webinar_id,
        user_id=user.id,
        ppt_url=ppt_url
    )
    await registration.insert()
    
    await log_action(
        user_id=user.id,
        action_type="WEBINAR_REGISTERED",
        entity_type="WEBINAR",
        entity_id=webinar_id,
        request=request
    )
    
    # Update count
    webinar.registered_count += 1
    await webinar.save()
    
    # Notify student (Confirmation)
    await broadcast_notification(
        user_id=user.id,
        title="Tecktal Registration Confirmed",
        message=f"You are registered for '{webinar.title}'. See you there!",
        notif_type=NotificationType.transactional,
        action_url="/dashboard/webinars"
    )
    
    # Notify Admin
    await notify_admins(
        title="New Webinar Registration",
        message=f"A student just registered for '{webinar.title}'.",
        notif_type=NotificationType.workflow
    )
    
    return registration

@router.post("/{webinar_id}/register-with-ppt", response_model=WebinarRegistrationOut)
async def register_for_webinar_with_ppt(
    webinar_id: UUID,
    request: Request,
    ppt_file: UploadFile = File(...),
    user: User = Depends(get_current_user)
):
    webinar = await Webinar.find_one(Webinar.id == webinar_id)
    if not webinar:
        raise HTTPException(status_code=404, detail="TechTalk not found")
    
    # Check if already registered
    existing = await WebinarRegistration.find_one(
        WebinarRegistration.webinar_id == webinar_id,
        WebinarRegistration.user_id == user.id
    )
    if existing:
        if existing.submission_status == "rejected":
            raise HTTPException(status_code=400, detail="Your previous submission was rejected. You cannot re-apply.")
        return existing

    if webinar.max_capacity and webinar.registered_count >= webinar.max_capacity:
        raise HTTPException(status_code=400, detail="This TechTalk is full")

    # Handle File Upload
    try:
        # Create directory if not exists
        upload_dir = "uploads/techtalks"
        os.makedirs(upload_dir, exist_ok=True)
        
        # Create unique filename
        timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
        safe_filename = ppt_file.filename.replace(" ", "_")
        file_name = f"{user.id}_{timestamp}_{safe_filename}"
        file_path = os.path.join(upload_dir, file_name)
        
        # Save file
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(ppt_file.file, buffer)
            
        ppt_url = f"/uploads/techtalks/{file_name}"
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save PPT file: {str(e)}")

    registration = WebinarRegistration(
        webinar_id=webinar_id,
        user_id=user.id,
        ppt_url=ppt_url,
        submission_status="pending",
        submitted_at=datetime.utcnow()
    )
    await registration.insert()
    
    await log_action(
        user_id=user.id,
        action_type="WEBINAR_REGISTERED_WITH_PPT",
        entity_type="WEBINAR",
        entity_id=webinar_id,
        request=request
    )
    
    # Update count
    webinar.registered_count += 1
    await webinar.save()
    
    # Notify student
    await broadcast_notification(
        user_id=user.id,
        title="TechTalk Registration Received",
        message=f"You've registered for '{webinar.title}'. Your PPT is being reviewed.",
        notif_type=NotificationType.transactional,
        action_url="/dashboard/webinars"
    )
    
    # Notify Admin
    await notify_admins(
        title="New PPT Submission",
        message=f"Student {user.email} submitted a PPT for '{webinar.title}'.",
        notif_type=NotificationType.workflow
    )
    
    return registration

@router.get("/my", response_model=List[WebinarRegistrationOut])
async def get_my_webinars(user: User = Depends(get_current_user)):
    # Use Beanie 'In' with explicit list to handle both UUID and String formats safely
    registrations = await WebinarRegistration.find(
        In(WebinarRegistration.user_id, [user.id, str(user.id)])
    ).to_list()
    
    # Populate webinars manually to avoid model attribute assignment errors
    results = []
    for reg in registrations:
        webinar = await Webinar.find_one(Webinar.id == reg.webinar_id)
        reg_dict = reg.model_dump()
        reg_dict["webinar"] = webinar
        results.append(reg_dict)
        
    return results

@router.get("/admin/stats")
async def get_admin_stats(user: User = Depends(require_role(AppRole.admin))):
    total_webinars = await Webinar.count()
    total_regs = await WebinarRegistration.count()
    # Simple revenue calculation
    webinars = await Webinar.find_all().to_list()
    total_revenue = 0
    for w in webinars:
        if w.price > 0:
            regs = await WebinarRegistration.find(WebinarRegistration.webinar_id == w.id).count()
            total_revenue += regs * w.price
            
    return {
        "total_webinars": total_webinars,
        "total_registrations": total_regs,
        "revenue": total_revenue
    }

@router.get("/{webinar_id}/attendees", response_model=List[WebinarAttendeeOut])
async def get_attendees(
    webinar_id: UUID,
    user: User = Depends(require_role(AppRole.admin))
):
    regs = await WebinarRegistration.find(WebinarRegistration.webinar_id == webinar_id).to_list()
    
    # Populate user info for each registration
    detailed_regs = []
    for reg in regs:
        u = await User.get(reg.user_id)
        # Convert to dict and add user info
        reg_dict = reg.model_dump()
        if u:
            profile = await Profile.find_one(Profile.user_id == u.id)
            reg_dict["user_details"] = {
                "full_name": profile.full_name if profile and profile.full_name else "N/A",
                "email": u.email,
                "avatar_url": profile.avatar_url if profile else None
            }
        else:
            reg_dict["user_details"] = None
            
        detailed_regs.append(reg_dict)
        
    return detailed_regs

@router.post("/registrations/{reg_id}/submit-ppt", response_model=WebinarRegistrationOut)
async def submit_ppt(
    reg_id: UUID,
    data: PPTSubmission,
    request: Request,
    user: User = Depends(get_current_user)
):
    reg = await WebinarRegistration.find_one(
        WebinarRegistration.id == reg_id,
        WebinarRegistration.user_id == user.id
    )
    if not reg:
        raise HTTPException(status_code=404, detail="Registration not found")
    
    reg.ppt_url = data.ppt_url
    reg.submitted_at = datetime.utcnow()
    await reg.save()
    
    await log_action(
        user_id=user.id,
        action_type="WEBINAR_PPT_SUBMITTED",
        entity_type="WEBINAR_REGISTRATION",
        entity_id=reg.id,
        request=request
    )
    
    # Notify Admin
    webinar = await Webinar.find_one(Webinar.id == reg.webinar_id)
    await notify_admins(
        title="Project PPT Submitted",
        message=f"{user.profile.full_name} submitted a project idea for '{webinar.title}'.",
        notif_type=NotificationType.workflow,
        action_url=f"/dashboard/webinars"
    )
    
    return reg

@router.post("/registrations/{reg_id}/review", response_model=WebinarRegistrationOut)
async def review_submission(
    reg_id: UUID,
    data: ReviewSubmission,
    request: Request,
    user: User = Depends(require_role(AppRole.admin))
):
    reg = await WebinarRegistration.find_one(WebinarRegistration.id == reg_id)
    if not reg:
        raise HTTPException(status_code=404, detail="Registration not found")
    
    webinar = await Webinar.find_one(Webinar.id == reg.webinar_id)
    if not webinar:
        raise HTTPException(status_code=404, detail="Webinar not found")
    
    old_status = reg.submission_status
    reg.submission_status = data.status
    reg.admin_feedback = data.feedback
    await reg.save()
    
    # Update webinar accepted_count
    if data.status == "accepted" and old_status != "accepted":
        webinar.accepted_count += 1
        await webinar.save()
    elif data.status != "accepted" and old_status == "accepted":
        webinar.accepted_count = max(0, webinar.accepted_count - 1)
        await webinar.save()
        
    await log_action(
        user_id=user.id,
        action_type="WEBINAR_PPT_REVIEWED",
        entity_type="WEBINAR_REGISTRATION",
        entity_id=reg.id,
        request=request
    )
    
    # Notify Student
    status_msg = "selected" if data.status == "accepted" else "rejected"
    await broadcast_notification(
        user_id=reg.user_id,
        title=f"Tecktal Status Update",
        message=f"Your project idea for '{webinar.title}' has been {status_msg}.",
        notif_type=NotificationType.transactional,
        action_url="/dashboard/webinars"
    )
    
    return reg
