from fastapi import APIRouter, Depends, HTTPException, Query, Request
from app.models import User, Webinar, WebinarRegistration, AppRole
from app.schemas import WebinarOut, WebinarCreate, WebinarUpdate, WebinarRegistrationOut, UserOut
from app.auth_utils import get_current_user, require_role
from app.audit_utils import log_action
from uuid import UUID
from datetime import datetime
from typing import List, Optional
from beanie.operators import In

from app.notify_utils import notify_all_users, notify_admins, create_notification
from app.models import NotificationType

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
            title="New Webinar Scheduled!",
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
        return existing

    if webinar.max_capacity and webinar.registered_count >= webinar.max_capacity:
        raise HTTPException(status_code=400, detail="Webinar is full")

    registration = WebinarRegistration(
        webinar_id=webinar_id,
        user_id=user.id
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
    await create_notification(
        user_id=user.id,
        title="Webinar Registration Confirmed",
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

@router.get("/my", response_model=List[WebinarRegistrationOut])
async def get_my_webinars(user: User = Depends(get_current_user)):
    registrations = await WebinarRegistration.find(WebinarRegistration.user_id == user.id).to_list()
    # Populate webinars
    for reg in registrations:
        reg.webinar = await Webinar.find_one(Webinar.id == reg.webinar_id)
    return registrations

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

@router.get("/{webinar_id}/attendees", response_model=List[WebinarRegistrationOut])
async def get_attendees(
    webinar_id: UUID,
    user: User = Depends(require_role(AppRole.admin))
):
    regs = await WebinarRegistration.find(WebinarRegistration.webinar_id == webinar_id).to_list()
    # Optionally populate user info
    return regs
