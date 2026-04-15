from app.models import Notification, NotificationPreference, NotificationType, NotificationLog
from uuid import UUID
from typing import Optional

async def create_notification(
    user_id: UUID,
    title: str,
    message: str,
    type: NotificationType,
    action_url: Optional[str] = None
):
    """
    Utility to create an in-app notification and check user preferences for external channels.
    """
    # 1. Create In-App Notification
    notif = Notification(
        user_id=user_id,
        title=title,
        message=message,
        type=type,
        action_url=action_url
    )
    await notif.insert()

    # 2. Check Preferences for Email/Push
    prefs = await NotificationPreference.find_one(NotificationPreference.user_id == user_id)
    if not prefs:
        prefs = NotificationPreference(user_id=user_id)
        await prefs.insert()

    # Logic for sending email/push would go here based on prefs
    # For now, we just log it
    if type == NotificationType.transactional or prefs.email_enabled:
        # Simulate email send
        log = NotificationLog(
            user_id=user_id,
            type=title,
            channel="email",
            status="sent"
        )
        await log.insert()

    return notif
