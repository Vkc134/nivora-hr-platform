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

async def notify_all_users(
    title: str,
    message: str,
    notif_type: NotificationType = NotificationType.engagement,
    action_url: Optional[str] = None,
    exclude_user_id: Optional[UUID] = None
):
    """Notify all users in the system."""
    users = await User.find_all().to_list()
    for user in users:
        if exclude_user_id and user.id == exclude_user_id:
            continue
        await create_notification(user.id, title, message, notif_type, action_url)

async def notify_admins(
    title: str,
    message: str,
    notif_type: NotificationType = NotificationType.transactional,
    action_url: Optional[str] = None
):
    """Notify all administrators."""
    admins = await User.find(User.role == AppRole.admin).to_list()
    for admin in admins:
        await create_notification(admin.id, title, message, notif_type, action_url)

async def notify_role(
    role: AppRole,
    title: str,
    message: str,
    notif_type: NotificationType = NotificationType.workflow,
    action_url: Optional[str] = None
):
    """Notify all users with a specific role."""
    users = await User.find(User.role == role).to_list()
    for user in users:
        await create_notification(user.id, title, message, notif_type, action_url)
