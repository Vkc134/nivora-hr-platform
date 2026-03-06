from datetime import datetime
from typing import Optional, List
from uuid import UUID, uuid4
from beanie import Document, Link, PydanticObjectId
from pydantic import Field, EmailStr
from enum import Enum
import enum

class AppRole(str, enum.Enum):
    student = "student"
    jobseeker = "jobseeker"
    hr = "hr"
    admin = "admin"

class User(Document):
    id: UUID = Field(default_factory=uuid4)
    email: EmailStr
    hashed_password: Optional[str] = None
    role: AppRole = AppRole.jobseeker
    is_approved: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    # External Auth
    google_id: Optional[str] = None
    
    # Password Reset
    reset_token: Optional[str] = None
    reset_token_expires: Optional[datetime] = None
    
    # GDPR & Consent
    marketing_consent_timestamp: Optional[datetime] = None
    
    class Settings:
        name = "users"

class NotificationType(str, Enum):
    transactional = "transactional"
    workflow = "workflow"
    engagement = "engagement"
    marketing = "marketing"

class Notification(Document):
    id: UUID = Field(default_factory=uuid4)
    user_id: UUID
    title: str
    message: str
    type: NotificationType
    read_status: bool = False
    action_url: Optional[str] = None # Deep link
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "notifications"

class NotificationPreference(Document):
    user_id: UUID
    email_enabled: bool = True
    push_enabled: bool = True
    marketing_enabled: bool = False
    webinar_alerts: bool = True
    job_match_alerts: bool = True
    min_match_score: int = 75 # User threshold for AI match alerts
    
    class Settings:
        name = "notification_preferences"

class NotificationLog(Document):
    id: UUID = Field(default_factory=uuid4)
    user_id: UUID
    type: str # e.g. "account_verification", "job_match"
    channel: str # email, push, sms
    status: str # sent, failed
    error_message: Optional[str] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "notification_logs"

class Profile(Document):
    id: UUID = Field(default_factory=uuid4)
    user_id: UUID  # Reference to User.id
    full_name: str = ""
    last_name: str = ""
    headline: Optional[str] = None
    avatar_url: Optional[str] = None
    location: Optional[str] = None
    skills: List[str] = []
    experience_years: int = 0
    education: Optional[str] = None
    bio: Optional[str] = None
    resume_url: Optional[str] = None
    resume_name: Optional[str] = None
    linkedin_url: Optional[str] = None
    portfolio_url: Optional[str] = None
    
    # Student specific fields
    mobile: Optional[str] = None
    institution: Optional[str] = None
    course: Optional[str] = None
    specialization: Optional[str] = None
    year_of_study: Optional[str] = None
    expected_graduation: Optional[str] = None
    cgpa: Optional[float] = None
    tenth_percentage: Optional[float] = None
    twelfth_percentage: Optional[float] = None
    diploma_percentage: Optional[float] = None
    looking_for_internship: bool = False
    internship_type: Optional[str] = None
    preferred_duration: Optional[str] = None
    preferred_domains: List[str] = []
    preferred_locations: List[str] = []
    willing_to_relocate: bool = False
    remote_preferred: bool = False
    certifications: List[str] = []
    projects: Optional[str] = None
    achievements: Optional[str] = None
    available_from: Optional[str] = None
    hours_per_week: Optional[str] = None

    # Job seeker specific fields
    is_fresher: bool = False
    relevant_experience: Optional[float] = None
    current_company: Optional[str] = None
    previous_companies: Optional[str] = None
    current_ctc: Optional[float] = None
    expected_ctc: Optional[float] = None
    notice_period: Optional[str] = None
    has_form_16: bool = False
    has_pf: bool = False
    pan_number: Optional[str] = None
    has_career_gaps: bool = False
    is_currently_working: bool = True
    overlaps: Optional[str] = None
    mobile_number: Optional[str] = None
    profile_views: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "profiles"

class Company(Document):
    id: UUID = Field(default_factory=uuid4)
    name: str
    logo_url: Optional[str] = None
    description: Optional[str] = None
    location: Optional[str] = None
    created_by: Optional[UUID] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "companies"

class Job(Document):
    id: UUID = Field(default_factory=uuid4)
    company_id: Optional[UUID] = None
    company_name: Optional[str] = None # For scraped jobs
    created_by: Optional[UUID] = None # Optional for system-jobs
    title: str
    department: Optional[str] = None
    location: Optional[str] = None
    type: str = "full-time"
    experience_min: int = 0
    experience_max: int = 5
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    salary_currency: str = "USD"
    skills: List[str] = []
    description: str
    status: str = "active" # active, draft, closed
    is_template: bool = False
    
    # External Scraper Fields
    external_apply_url: Optional[str] = None
    source_type: str = "internal" # internal / external
    source_name: Optional[str] = None # e.g. "LinkedIn", "CloudPyIT Scraper"
    is_active: bool = True
    
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    deadline: Optional[datetime] = None

    class Settings:
        name = "jobs"

class Application(Document):
    id: UUID = Field(default_factory=uuid4)
    job_id: UUID
    user_id: UUID
    status: str = "new"
    cover_letter: Optional[str] = None
    resume_url: Optional[str] = None
    match_score: Optional[int] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    # Masked Access System Fields
    resume_requested_by_hr: bool = False
    resume_unlocked_by_admin: bool = False
    contact_unlocked: bool = False
    unlock_requested_at: Optional[datetime] = None
    # Audit — who requested the resume unlock (HR user id). Optional for backward compat.
    requested_by_hr_id: Optional[UUID] = None

    class Settings:
        name = "applications"

class Webinar(Document):
    id: UUID = Field(default_factory=uuid4)
    title: str
    short_description: str
    full_description: str
    category: str = "AI" # AI, Web Dev, Interview Prep, etc.
    banner_image_url: Optional[str] = None
    speaker_name: str
    speaker_designation: Optional[str] = None
    speaker_company: Optional[str] = None
    event_type: str = "live" # live / recorded
    start_datetime: datetime
    end_datetime: datetime
    timezone: str = "UTC"
    registration_deadline: Optional[datetime] = None
    max_capacity: Optional[int] = None
    registered_count: int = 0
    price: float = 0.0 # 0 = free
    meeting_link: Optional[str] = None
    certificate_enabled: bool = False
    status: str = "draft" # draft / published / completed
    created_by: UUID
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "webinars"

class WebinarRegistration(Document):
    id: UUID = Field(default_factory=uuid4)
    webinar_id: UUID
    user_id: UUID
    payment_status: str = "completed"
    attendance_status: str = "scheduled"
    certificate_issued: bool = False
    registered_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "webinar_registrations"

class Project(Document):
    # Student Portfolio Projects
    id: UUID = Field(default_factory=uuid4)
    user_id: UUID
    title: str
    description: str
    tech_stack: List[str] = []
    github_url: Optional[str] = None
    live_demo_url: Optional[str] = None
    image_url: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    is_featured: bool = False
    visibility: str = "public" # public / private
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "user_projects"

class ProjectTask(Document):
    # Admin Assigned Tasks / Projects
    id: UUID = Field(default_factory=uuid4)
    title: str
    description: str
    category: str
    difficulty_level: str # beginner / intermediate / advanced
    estimated_time: Optional[str] = None
    required_skills: List[str] = []
    submission_type: str = "github" # github / file / both
    start_date: Optional[datetime] = None
    deadline: Optional[datetime] = None
    max_submissions: Optional[int] = None
    reward_type: str = "certificate" # certificate / internship / badge
    score_weightage: int = 100
    status: str = "draft" # draft / published / closed
    created_by: UUID
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "project_tasks"

class TaskSubmission(Document):
    id: UUID = Field(default_factory=uuid4)
    task_id: UUID
    user_id: UUID
    github_url: Optional[str] = None
    file_upload_url: Optional[str] = None
    notes: Optional[str] = None
    submission_status: str = "submitted" # submitted / reviewed / approved / rejected
    score: Optional[int] = None
    feedback: Optional[str] = None
    submitted_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "task_submissions"

class ApplicationNote(Document):
    id: UUID = Field(default_factory=uuid4)
    application_id: UUID
    note: str
    added_by: UUID
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "application_notes"

class Interview(Document):
    id: UUID = Field(default_factory=uuid4)
    application_id: UUID
    interview_date: datetime
    interviewer_name: str
    feedback: Optional[str] = None
    status: str = "scheduled"
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "interviews"

class Promotion(Document):
    id: UUID = Field(default_factory=uuid4)
    job_id: UUID
    plan_type: str
    price: float
    payment_status: str = "pending"
    start_date: datetime
    end_date: datetime
    impressions_count: int = 0
    clicks_count: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "job_promotions"

class CMSPage(Document):
    id: UUID = Field(default_factory=uuid4)
    slug: str
    title: str
    content_html: str
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    updated_by: UUID
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "cms_pages"

class CMSAsset(Document):
    id: UUID = Field(default_factory=uuid4)
    type: str # hero_image / banner / blog_image
    image_url: str
    linked_page: Optional[str] = None
    active_flag: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "cms_assets"

class LoginAttempt(Document):
    id: UUID = Field(default_factory=uuid4)
    user_id: Optional[UUID] = None
    email: str
    ip_address: str
    success_flag: bool
    timestamp: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "login_attempts"

class ApiKey(Document):
    id: UUID = Field(default_factory=uuid4)
    key_name: str
    key_hash: str
    permissions: List[str] = []
    created_by: UUID
    active_flag: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "api_keys"

class AuditLog(Document):
    id: UUID = Field(default_factory=uuid4)
    user_id: UUID
    action_type: str
    entity_type: str
    entity_id: UUID
    ip_address: Optional[str] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "audit_logs"

class DirectMessage(Document):
    id: UUID = Field(default_factory=uuid4)
    sender_id: UUID
    receiver_id: UUID
    job_id: Optional[UUID] = None
    message_text: str
    read_flag: bool = False
    timestamp: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "direct_messages"

class EmailLog(Document):
    id: UUID = Field(default_factory=uuid4)
    user_id: UUID
    template_name: str
    sent_status: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "email_logs"
