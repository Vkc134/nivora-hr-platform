import asyncio
from beanie import init_beanie
from motor.motor_asyncio import AsyncIOMotorClient
from app.models import EmailOTP, VerifiedEmail, OTPRequestLog, User, Profile, Job, Application, Company, Webinar, WebinarRegistration, Project, ProjectTask, TaskSubmission, ApplicationNote, Interview, Promotion, CMSPage, CMSAsset, LoginAttempt, ApiKey, AuditLog, DirectMessage, EmailLog, Notification, NotificationPreference, NotificationLog
from app.models_subscription import SubscriptionPlan, HRSubscription, SubscriptionUsage
from datetime import datetime

async def test():
    client = AsyncIOMotorClient("mongodb://localhost:27017")
    await init_beanie(
        database=client.career_compass_ai,
        document_models=[
            User, Profile, Job, Application, Company, 
            Webinar, WebinarRegistration, Project, ProjectTask, TaskSubmission, ApplicationNote, 
            Interview, Promotion, CMSPage, CMSAsset, 
            LoginAttempt, ApiKey, AuditLog, DirectMessage, EmailLog,
            Notification, NotificationPreference, NotificationLog,
            SubscriptionPlan, HRSubscription, SubscriptionUsage,
            EmailOTP, VerifiedEmail, OTPRequestLog
        ]
    )
    
    try:
        # This is what's in the router
        email = "test@example.com"
        print("Testing find_one().sort()...")
        record = await EmailOTP.find_one(EmailOTP.email == email).sort(-EmailOTP.created_at)
        # ^ This will likely fail if my theory is correct
        
        # Testing the correct way
        print("Testing find().sort().first_or_none()...")
        record = await EmailOTP.find(EmailOTP.email == email).sort(-EmailOTP.created_at).first_or_none()
        print(f"Success! Record: {record}")
    except Exception as e:
        print(f"Caught error: {e}")

if __name__ == "__main__":
    asyncio.run(test())
