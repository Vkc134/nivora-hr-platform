from fastapi import APIRouter, Depends, HTTPException, Query
from app.models import User, Notification, NotificationPreference, NotificationType
from app.schemas import (
    NotificationOut, NotificationPreferenceOut, NotificationPreferenceUpdate
)
from app.auth_utils import get_current_user
from uuid import UUID
from datetime import datetime
from typing import List, Optional

router = APIRouter()

@router.get("", response_model=List[NotificationOut])
async def list_my_notifications(
    user: User = Depends(get_current_user),
    type: Optional[str] = Query(None),
    unread_only: bool = Query(False)
):
    query = {"user_id": user.id}
    if type:
        query["type"] = type
    if unread_only:
        query["read_status"] = False
        
    return await Notification.find(query).sort(-Notification.created_at).to_list()

@router.put("/mark-all-read")
async def mark_all_read(user: User = Depends(get_current_user)):
    await Notification.find(
        Notification.user_id == user.id, 
        Notification.read_status == False
    ).update({"$set": {"read_status": True}})
    return {"status": "ok"}

@router.put("/{notification_id}/read")
async def mark_as_read(
    notification_id: UUID, 
    user: User = Depends(get_current_user)
):
    notif = await Notification.find_one(
        Notification.id == notification_id, 
        Notification.user_id == user.id
    )
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")
    
    notif.read_status = True
    await notif.save()
    return {"status": "ok"}

@router.delete("/clear-all")
async def clear_all_notifications(user: User = Depends(get_current_user)):
    await Notification.find(Notification.user_id == user.id).delete()
    return {"status": "ok"}

@router.get("/preferences", response_model=NotificationPreferenceOut)
async def get_preferences(user: User = Depends(get_current_user)):
    prefs = await NotificationPreference.find_one(NotificationPreference.user_id == user.id)
    if not prefs:
        # Create default preferences if not exist
        prefs = NotificationPreference(user_id=user.id)
        await prefs.insert()
    return prefs

@router.put("/preferences", response_model=NotificationPreferenceOut)
async def update_preferences(
    data: NotificationPreferenceUpdate,
    user: User = Depends(get_current_user)
):
    prefs = await NotificationPreference.find_one(NotificationPreference.user_id == user.id)
    if not prefs:
        prefs = NotificationPreference(user_id=user.id)
        await prefs.insert()
    
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(prefs, key, value)
    
    await prefs.save()
    return prefs
