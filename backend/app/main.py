from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os
from contextlib import asynccontextmanager

from app.database import init_db
from motor.motor_asyncio import AsyncIOMotorClient

import asyncio
import sys

from app.routers import (
    auth, users, jobs, applications,
    companies, webinars, projects, admin, messages, notifications,
    hr_access, cms, security, analytics, job_bulk, bulk_image_upload, jobs_bulk_actions,
    image_upload_preview, hr_subscription_router
)

# 🚀 Windows Subprocess Fix for Playwright
if sys.platform == 'win32':
    # Playwright on Windows requires ProactorEventLoopPolicy to support subprocesses
    asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())

load_dotenv()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await init_db()
    
    yield
    # Shutdown logic goes here

app = FastAPI(
    title="Career Platform API",
    description="Backend API for AI-powered career platform",
    version="1.0.0",
    lifespan=lifespan
)

# CORS - Development friendly configuration
raw_origins = os.getenv("CORS_ORIGINS", "*")
if raw_origins == "*":
    cors_config = {
        "allow_origins": [
            "http://localhost:8080",
            "http://localhost:5173",
            "http://localhost:3000",
            "http://127.0.0.1:8080",
            "http://127.0.0.1:5173",
            "http://127.0.0.1:3000",
        ],
        "allow_origin_regex": r"https?://(localhost|127\.0\.0\.1)(:\d+)?",
        "allow_credentials": True,
    }
else:
    origins = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]
    cors_config = {
        "allow_origins": origins,
        "allow_credentials": True,
    }

print(f"CORS initialized with config: {cors_config}")

app.add_middleware(
    CORSMiddleware,
    **cors_config,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition", "Content-Type"],
)

# Serve static files — resolve uploads dir relative to this file's location
from pathlib import Path
UPLOADS_DIR = Path(__file__).resolve().parent.parent / "uploads"
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")

# Routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(users.router, prefix="/api/users", tags=["Users"])
app.include_router(jobs.router, prefix="/api/jobs", tags=["Jobs"])
app.include_router(applications.router, prefix="/api/applications", tags=["Applications"])
app.include_router(companies.router, prefix="/api/companies", tags=["Companies"])
app.include_router(webinars.router, prefix="/api/webinars", tags=["Webinars"])
app.include_router(projects.router, prefix="/api/projects", tags=["Projects"])
app.include_router(admin.router, prefix="/api/admin", tags=["Admin"])
app.include_router(messages.router, prefix="/api/messages", tags=["Messages"])
app.include_router(notifications.router, prefix="/api/notifications", tags=["Notifications"])
app.include_router(hr_access.router, prefix="/api/hr-access", tags=["HR Access System"])
app.include_router(cms.router, prefix="/api/admin/cms", tags=["CMS"])
app.include_router(security.router, prefix="/api/admin/security", tags=["Security"])
app.include_router(analytics.router, prefix="/api/admin/analytics", tags=["Analytics"])
app.include_router(job_bulk.router, prefix="/api/jobs", tags=["Jobs Bulk"])
app.include_router(bulk_image_upload.router, prefix="/api/jobs", tags=["Jobs Image Bulk"])
app.include_router(image_upload_preview.router, prefix="/api/jobs", tags=["Jobs Image Preview"])
app.include_router(jobs_bulk_actions.router, prefix="/api/jobs", tags=["Jobs Bulk Actions"])
app.include_router(hr_subscription_router.router, prefix="/api/subscriptions", tags=["HR Subscriptions"])

@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "career-platform-api", "database": "mongodb"}
