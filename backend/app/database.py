from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from dotenv import load_dotenv
import os

from app.models import (
    User, Profile, Job, Application, Company, 
    Webinar, WebinarRegistration, Project, ProjectTask, TaskSubmission, ApplicationNote, 
    Interview, Promotion, CMSPage, CMSAsset, 
    LoginAttempt, ApiKey, AuditLog, DirectMessage, EmailLog,
    Notification, NotificationPreference, NotificationLog
)

from app.models_image import ImageUploadLog
from app.models_subscription import SubscriptionPlan, HRSubscription, SubscriptionUsage

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017/career_platform")

async def init_db():
    client = AsyncIOMotorClient(MONGODB_URL)
    await init_beanie(
        database=client.career_platform,
        document_models=[
            User,
            Profile,
            Job,
            Application,
            Company,
            Webinar,
            WebinarRegistration,
            Project,
            ProjectTask,
            TaskSubmission,
            ApplicationNote,
            Interview,
            Promotion,
            CMSPage,
            CMSAsset,
            LoginAttempt,
            ApiKey,
            AuditLog,
            DirectMessage,
            EmailLog,
            Notification,
            NotificationPreference,
            NotificationLog,
            ImageUploadLog,
            SubscriptionPlan,
            HRSubscription,
            SubscriptionUsage
        ]
    )
