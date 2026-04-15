from apscheduler.schedulers.asyncio import AsyncIOScheduler
from datetime import datetime, timedelta
from app.services.email_service import send_email
import logging

logger = logging.getLogger(__name__)

scheduler = AsyncIOScheduler()

async def send_interview_reminder(user_email: str, job_title: str, start_time: datetime):
    try:
        subject = f"Reminder: Interview for {job_title}"
        body = (
            f"Hello,\n\n"
            f"This is a reminder that your interview for {job_title} is scheduled for today.\n\n"
            f"Time: {start_time.strftime('%H:%M')} (Timezone: UTC)\n\n"
            f"Please ensure you are prepared and have a stable internet connection.\n\n"
            f"Good luck!"
        )
        await send_email(
            to_email=user_email,
            subject=subject,
            body=body,
            template_name="interview_reminder"
        )
        logger.info(f"Reminder sent to {user_email} for {job_title}")
    except Exception as e:
        logger.error(f"Failed to send reminder to {user_email}: {e}")

def schedule_interview_reminder(user_email: str, job_title: str, start_time: datetime):
    # Schedule for 1 hour before the interview
    reminder_time = start_time - timedelta(hours=1)
    
    # If the interview is starting in less than an hour, schedule it for 1 minute from now
    if reminder_time < datetime.utcnow():
        reminder_time = datetime.utcnow() + timedelta(minutes=1)
    
    scheduler.add_job(
        send_interview_reminder,
        'date',
        run_date=reminder_time,
        args=[user_email, job_title, start_time],
        id=f"reminder_{user_email}_{start_time.timestamp()}"
    )
    logger.info(f"Scheduled reminder for {user_email} at {reminder_time}")
