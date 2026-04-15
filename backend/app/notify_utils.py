from app.models import Notification, NotificationType, User, AppRole
from uuid import UUID
from typing import Optional, List
from datetime import datetime


async def create_notification(
    user_id: UUID,
    title: str,
    message: str,
    notif_type: NotificationType = NotificationType.workflow,
    action_url: Optional[str] = None
):
    """Create a single notification for a specific user."""
    notification = Notification(
        user_id=user_id,
        title=title,
        message=message,
        type=notif_type,
        action_url=action_url,
        read_status=False,
        created_at=datetime.utcnow()
    )
    await notification.insert()


async def broadcast_notification(
    user_id: UUID,
    title: str,
    message: str,
    notif_type: NotificationType = NotificationType.workflow,
    action_url: Optional[str] = None
):
    """Create notification in DB AND push live via WebSocket if user is online."""
    # 1. Save to DB (same as create_notification)
    notification = Notification(
        user_id=user_id,
        title=title,
        message=message,
        type=notif_type,
        action_url=action_url,
        read_status=False,
        created_at=datetime.utcnow()
    )
    await notification.insert()

    # 2. Push live via WebSocket (lazy import to avoid circular dependency)
    from app.core.ws_manager import manager
    payload = {
        "type": "notification",
        "id": str(notification.id),
        "title": title,
        "message": message,
        "notif_type": notif_type.value,
        "action_url": action_url,
        "read_status": False,
        "created_at": notification.created_at.isoformat()
    }
    await manager.send_to_user(str(user_id), payload)


async def get_online_users() -> list[str]:
    """Return list of currently online user_id strings."""
    from app.core.ws_manager import manager
    return manager.get_online_user_ids()


async def notify_all_users(
    title: str,
    message: str,
    notif_type: NotificationType = NotificationType.engagement,
    action_url: Optional[str] = None,
    exclude_user_id: Optional[UUID] = None
):
    """Notify all users in the system and push live."""
    users = await User.find_all().to_list()
    for user in users:
        if exclude_user_id and user.id == exclude_user_id:
            continue
        await broadcast_notification(user.id, title, message, notif_type, action_url)


async def notify_admins(
    title: str,
    message: str,
    notif_type: NotificationType = NotificationType.transactional,
    action_url: Optional[str] = None
):
    """Notify all administrators and push live."""
    admins = await User.find(User.role == AppRole.admin).to_list()
    for admin in admins:
        await broadcast_notification(admin.id, title, message, notif_type, action_url)


async def notify_role(
    role: AppRole,
    title: str,
    message: str,
    notif_type: NotificationType = NotificationType.workflow,
    action_url: Optional[str] = None
):
    """Notify all users with a specific role and push live."""
    users = await User.find(User.role == role).to_list()
    for user in users:
        await broadcast_notification(user.id, title, message, notif_type, action_url)

