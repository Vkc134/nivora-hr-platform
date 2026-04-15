from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from dotenv import load_dotenv
import os

from app.models import (
    User, Profile, BaseProfile, StudentProfile, JobSeekerProfile, HRProfile, Job, Application, Company, 
    Webinar, WebinarRegistration, Project, ProjectTask, TaskSubmission, ApplicationNote, 
    Interview, Promotion, CMSPage, CMSAsset, 
    LoginAttempt, ApiKey, AuditLog, DirectMessage, EmailLog, EmailOTP, VerifiedEmail, OTPRequestLog,
    Notification, NotificationPreference, NotificationLog,
    ApplicationStageHistory, CandidateProfile, OrganizationUser, InterviewFeedback, CandidateAvailability, Resume, ScrapedJob,
    InterviewSlot, OfferLetter, Conversation, ConversationMessage, Assessment, AssessmentSubmission
)

from app.models_image import ImageUploadLog
from app.models_subscription import SubscriptionPlan, HRSubscription, SubscriptionUsage
from app.resume_optimizer.models import ResumeOptimizerSession

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017/career_platform")

async def init_db():
    client = AsyncIOMotorClient(MONGODB_URL)
    await init_beanie(
        database=client.career_platform,
        document_models=[
            User,
            BaseProfile,
            Profile,
            StudentProfile,
            JobSeekerProfile,
            HRProfile,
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
            SubscriptionUsage,
            EmailOTP,
            VerifiedEmail,
            OTPRequestLog,
            ResumeOptimizerSession,
            ApplicationStageHistory,
            CandidateProfile,
            OrganizationUser,
            InterviewFeedback,
            CandidateAvailability,
            Resume,
            ScrapedJob,
            InterviewSlot,
            OfferLetter,
            Conversation,
            ConversationMessage,
            Assessment,
            AssessmentSubmission
        ]
    )
