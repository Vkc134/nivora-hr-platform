from fastapi import FastAPI, Request, Response
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os
from contextlib import asynccontextmanager

# Load environment variables before importing app modules
load_dotenv()

from app.database import init_db
from app.services.scheduler import scheduler as email_scheduler
from motor.motor_asyncio import AsyncIOMotorClient

import asyncio
import sys

from app.routers import (
    auth, users, jobs, applications,
    companies, webinars, projects, admin, messages, notifications,
    hr_access, cms, security, analytics, job_bulk, bulk_image_upload, jobs_bulk_actions,
    image_upload_preview, hr_subscription_router, email_verification_router,
    interviews, offers, conversations, assessments, ws
)
from app import resume_optimizer
from app import resume_templates

# 🚀 Windows Subprocess Fix for Playwright
if sys.platform == 'win32':
    # Playwright on Windows requires ProactorEventLoopPolicy to support subprocesses
    asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())

load_dotenv()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await init_db()
    email_scheduler.start()
    
    yield
    # Shutdown logic goes here
    email_scheduler.shutdown()

app = FastAPI(
    title="Career Platform API",
    description="Backend API for AI-powered career platform",
    version="1.0.0",
    lifespan=lifespan
)

# CORS - Hardened configuration
raw_origins = os.getenv("CORS_ORIGINS", "")
if not raw_origins:
    # Use explicit locals for local development
    origins = [
        "http://localhost:8080",
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:8080",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
        "http://localhost",
        "http://127.0.0.1",
    ]
    cors_config = {
        "allow_origins": origins,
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

# Security Headers & Server Masking Middleware
@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    csp_content = (
        "default-src 'self'; "
        "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://apis.google.com https://checkout.razorpay.com https://cdn.jsdelivr.net; "
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net; "
        "font-src 'self' https://fonts.gstatic.com; "
        "img-src 'self' data: https:; "
        f"connect-src 'self' ws: wss: https://api.openrouter.ai https://lumberjack.razorpay.com {' '.join(origins)}; "
        f"frame-ancestors 'self' {' '.join(origins)};"
    )
    response.headers["Content-Security-Policy"] = csp_content
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "SAMEORIGIN"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
    response.headers["Server"] = "CareerPlatform-Gateway" # Mask Uvicorn
    return response

# Global Exception Hardening (Prevent Stack Trace Leak)
@app.exception_handler(Exception)
async def common_exception_handler(request: Request, exc: Exception):
    # Log internally (not to client)
    import traceback
    print(f"CRITICAL ERROR: {exc}")
    traceback.print_exc()
    
    # Don't mask Starlette HTTPExceptions (like 404, 401, 403)
    if isinstance(exc, StarletteHTTPException):
        return JSONResponse(
            status_code=exc.status_code,
            content={"detail": exc.detail},
        )
    
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal server error occurred. Our engineers have been notified."}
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
app.include_router(email_verification_router.router, prefix="/api/email", tags=["Email Verification"])
app.include_router(resume_optimizer.router, prefix="/api/resume-optimize", tags=["Resume Optimizer"])
app.include_router(resume_templates.router, prefix="/api/resume-template", tags=["Resume Templates"])
app.include_router(interviews.router, prefix="/api/interviews", tags=["Interviews"])
app.include_router(offers.router, prefix="/api/offers", tags=["Offers"])
app.include_router(conversations.router, prefix="/api/conversations", tags=["Conversations"])
app.include_router(assessments.router, prefix="/api/assessments", tags=["Assessments"])
app.include_router(ws.router, prefix="/api/ws", tags=["WebSocket"])

@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "career-platform-api", "database": "mongodb"}
