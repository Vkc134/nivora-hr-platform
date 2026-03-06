from __future__ import annotations
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID
from app.models import AppRole


# Auth
class SignupRequest(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    role: AppRole = AppRole.jobseeker


class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    role: Optional[AppRole] = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserOut"


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str


class GoogleLoginRequest(BaseModel):
    id_token: str
    role: Optional[AppRole] = AppRole.jobseeker


# User
class UserOut(BaseModel):
    id: UUID
    email: str
    role: Optional[AppRole] = None
    is_approved: bool = True
    marketing_consent_timestamp: Optional[datetime] = None
    profile: Optional["ProfileOut"] = None

    class Config:
        from_attributes = True


class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    marketing_enabled: Optional[bool] = None


# Profile
class ProfileOut(BaseModel):
    id: UUID
    full_name: str
    last_name: str = ""
    headline: Optional[str] = None
    avatar_url: Optional[str] = None
    location: Optional[str] = None
    skills: List[str] = Field(default_factory=list)
    experience_years: int = 0
    education: Optional[str] = None
    bio: Optional[str] = None
    resume_url: Optional[str] = None
    resume_name: Optional[str] = None
    linkedin_url: Optional[str] = None
    portfolio_url: Optional[str] = None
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
    preferred_domains: List[str] = Field(default_factory=list)
    preferred_locations: List[str] = Field(default_factory=list)
    willing_to_relocate: bool = False
    remote_preferred: bool = False
    certifications: List[str] = Field(default_factory=list)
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

    class Config:
        from_attributes = True


class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    last_name: Optional[str] = None
    headline: Optional[str] = None
    location: Optional[str] = None
    skills: Optional[List[str]] = None
    experience_years: Optional[int] = None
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
    looking_for_internship: Optional[bool] = None
    internship_type: Optional[str] = None
    preferred_duration: Optional[str] = None
    preferred_domains: Optional[list[str]] = None
    preferred_locations: Optional[list[str]] = None
    willing_to_relocate: Optional[bool] = None
    remote_preferred: Optional[bool] = None
    certifications: Optional[List[str]] = None
    projects: Optional[str] = None
    achievements: Optional[str] = None
    available_from: Optional[str] = None
    hours_per_week: Optional[str] = None
    # Job seeker specific fields
    is_fresher: Optional[bool] = None
    relevant_experience: Optional[float] = None
    current_company: Optional[str] = None
    previous_companies: Optional[str] = None
    current_ctc: Optional[float] = None
    expected_ctc: Optional[float] = None
    notice_period: Optional[str] = None
    has_form_16: Optional[bool] = None
    has_pf: Optional[bool] = None
    pan_number: Optional[str] = None
    has_career_gaps: Optional[bool] = None
    is_currently_working: Optional[bool] = None
    overlaps: Optional[str] = None
    mobile_number: Optional[str] = None


# Company
class CompanyCreate(BaseModel):
    name: str
    description: Optional[str] = None
    location: Optional[str] = None
    logo_url: Optional[str] = None


class CompanyOut(BaseModel):
    id: UUID
    name: str
    logo_url: Optional[str] = None
    description: Optional[str] = None
    location: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


# Job
class JobCreate(BaseModel):
    company_id: Optional[UUID] = None
    company_name: Optional[str] = None
    title: str
    department: Optional[str] = None
    location: Optional[str] = None
    type: str = "full-time"
    experience_min: int = 0
    experience_max: int = 5
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    salary_currency: str = "USD"
    skills: list[str] = []
    description: str
    deadline: Optional[datetime] = None
    is_template: bool = False
    status: str = "active"


class JobUpdate(BaseModel):
    title: Optional[str] = None
    company_name: Optional[str] = None
    department: Optional[str] = None
    location: Optional[str] = None
    type: Optional[str] = None
    experience_min: Optional[int] = None
    experience_max: Optional[int] = None
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    salary_currency: Optional[str] = None
    skills: Optional[list[str]] = None
    description: Optional[str] = None
    status: Optional[str] = None
    deadline: Optional[datetime] = None
    is_template: Optional[bool] = None


class JobOut(BaseModel):
    id: UUID
    company_id: Optional[UUID] = Field(default=None)
    company: Optional[CompanyOut] = None
    created_by: Optional[UUID] = Field(default=None)
    title: str
    department: Optional[str] = None
    location: Optional[str] = None
    type: str
    experience_min: int
    experience_max: int
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    salary_currency: str = "USD"
    skills: list[str] = []
    description: str
    status: str
    is_active: bool = True
    company_name: Optional[str] = None
    external_apply_url: Optional[str] = None
    source_type: str = "internal"
    source_name: Optional[str] = None
    is_template: bool
    created_at: datetime
    deadline: Optional[datetime] = None
    applicant_count: int = 0
    ai_match_score: Optional[int] = None
    has_applied: bool = False

    class Config:
        from_attributes = True


# Application
class ApplicationCreate(BaseModel):
    job_id: UUID
    cover_letter: Optional[str] = None
    resume_url: Optional[str] = None


class ApplicationUpdate(BaseModel):
    status: Optional[str] = None


class ApplicationOut(BaseModel):
    id: UUID
    job_id: UUID
    user_id: UUID
    status: str
    cover_letter: Optional[str] = None
    resume_url: Optional[str] = None
    match_score: Optional[int] = None
    created_at: datetime
    job: Optional[JobOut] = None
    user: Optional[UserOut] = None

    class Config:
        from_attributes = True


# Webinar
class WebinarCreate(BaseModel):
    title: str
    short_description: str
    full_description: str
    category: str = "AI"
    banner_image_url: Optional[str] = None
    speaker_name: str
    speaker_designation: Optional[str] = None
    speaker_company: Optional[str] = None
    event_type: str = "live"
    start_datetime: datetime
    end_datetime: datetime
    timezone: str = "UTC"
    registration_deadline: Optional[datetime] = None
    max_capacity: Optional[int] = None
    price: float = 0.0
    meeting_link: Optional[str] = None
    certificate_enabled: bool = False
    status: str = "draft"

class WebinarUpdate(BaseModel):
    title: Optional[str] = None
    short_description: Optional[str] = None
    full_description: Optional[str] = None
    category: Optional[str] = None
    banner_image_url: Optional[str] = None
    speaker_name: Optional[str] = None
    speaker_designation: Optional[str] = None
    speaker_company: Optional[str] = None
    event_type: Optional[str] = None
    start_datetime: Optional[datetime] = None
    end_datetime: Optional[datetime] = None
    timezone: Optional[str] = None
    registration_deadline: Optional[datetime] = None
    max_capacity: Optional[int] = None
    price: Optional[float] = None
    meeting_link: Optional[str] = None
    certificate_enabled: Optional[bool] = None
    status: Optional[str] = None

class WebinarOut(BaseModel):
    id: UUID
    title: str
    short_description: str
    full_description: str
    category: str
    banner_image_url: Optional[str] = None
    speaker_name: str
    speaker_designation: Optional[str] = None
    speaker_company: Optional[str] = None
    event_type: str
    start_datetime: datetime
    end_datetime: datetime
    timezone: str
    registration_deadline: Optional[datetime] = None
    max_capacity: Optional[int] = None
    registered_count: int
    price: float
    meeting_link: Optional[str] = None
    certificate_enabled: bool
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class WebinarRegistrationOut(BaseModel):
    id: UUID
    webinar_id: UUID
    user_id: UUID
    payment_status: str
    attendance_status: str
    certificate_issued: bool
    registered_at: datetime
    webinar: Optional[WebinarOut] = None

    class Config:
        from_attributes = True


class UserActivityOut(BaseModel):
    # Student / Job Seeker fields
    applications: Optional[List[ApplicationOut]] = Field(default_factory=list)
    webinar_registrations: Optional[List[WebinarRegistrationOut]] = Field(default_factory=list)
    
    # HR specific fields
    posted_jobs: Optional[List[JobOut]] = Field(default_factory=list)
    resume_requests: Optional[List[dict]] = Field(default_factory=list)


# Project (Student Portfolio)
class ProjectCreate(BaseModel):
    title: str
    description: str
    tech_stack: list[str] = []
    github_url: Optional[str] = None
    live_demo_url: Optional[str] = None
    image_url: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    is_featured: bool = False
    visibility: str = "public"

class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    tech_stack: Optional[list[str]] = None
    github_url: Optional[str] = None
    live_demo_url: Optional[str] = None
    image_url: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    is_featured: Optional[bool] = None
    visibility: Optional[str] = None

class ProjectOut(BaseModel):
    id: UUID
    user_id: UUID
    title: str
    description: str
    tech_stack: list[str]
    github_url: Optional[str] = None
    live_demo_url: Optional[str] = None
    image_url: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    is_featured: bool
    visibility: str
    created_at: datetime

    class Config:
        from_attributes = True

# Project Task (Admin Assigned)
class ProjectTaskCreate(BaseModel):
    title: str
    description: str
    category: str
    difficulty_level: str
    estimated_time: Optional[str] = None
    required_skills: List[str] = []
    submission_type: str = "github"
    start_date: Optional[datetime] = None
    deadline: Optional[datetime] = None
    max_submissions: Optional[int] = None
    reward_type: str = "certificate"
    score_weightage: int = 100
    status: str = "draft"

class ProjectTaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    difficulty_level: Optional[str] = None
    estimated_time: Optional[str] = None
    required_skills: Optional[List[str]] = None
    submission_type: Optional[str] = None
    start_date: Optional[datetime] = None
    deadline: Optional[datetime] = None
    max_submissions: Optional[int] = None
    reward_type: Optional[str] = None
    score_weightage: Optional[int] = None
    status: Optional[str] = None

class ProjectTaskOut(BaseModel):
    id: UUID
    title: str
    description: str
    category: str
    difficulty_level: str
    estimated_time: Optional[str] = None
    required_skills: List[str] = []
    submission_type: str
    start_date: Optional[datetime] = None
    deadline: Optional[datetime] = None
    max_submissions: Optional[int] = None
    reward_type: str
    score_weightage: int
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Task Submission
class TaskSubmissionCreate(BaseModel):
    task_id: UUID
    github_url: Optional[str] = None
    file_upload_url: Optional[str] = None
    notes: Optional[str] = None

class TaskSubmissionUpdate(BaseModel):
    submission_status: Optional[str] = None
    score: Optional[int] = None
    feedback: Optional[str] = None

class TaskSubmissionOut(BaseModel):
    id: UUID
    task_id: UUID
    user_id: UUID
    github_url: Optional[str] = None
    file_upload_url: Optional[str] = None
    notes: Optional[str] = None
    submission_status: str
    score: Optional[int] = None
    feedback: Optional[str] = None
    submitted_at: datetime
    task: Optional[ProjectTaskOut] = None
    user: Optional["UserOut"] = None

    class Config:
        from_attributes = True


# Message
class MessageCreate(BaseModel):
    receiver_id: UUID
    job_id: Optional[UUID] = None
    message_text: str


class MessageOut(BaseModel):
    id: UUID
    sender_id: UUID
    receiver_id: UUID
    job_id: Optional[UUID] = None
    message_text: str
    read_flag: bool
    timestamp: datetime

    class Config:
        from_attributes = True


# Notifications
class NotificationOut(BaseModel):
    id: UUID
    title: str
    message: str
    type: str # transactional, workflow, engagement, marketing
    read_status: bool
    action_url: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class NotificationPreferenceOut(BaseModel):
    user_id: UUID
    email_enabled: bool
    push_enabled: bool
    marketing_enabled: bool
    webinar_alerts: bool
    job_match_alerts: bool
    min_match_score: int

    class Config:
        from_attributes = True

class NotificationPreferenceUpdate(BaseModel):
    email_enabled: Optional[bool] = None
    push_enabled: Optional[bool] = None
    marketing_enabled: Optional[bool] = None
    webinar_alerts: Optional[bool] = None
    job_match_alerts: Optional[bool] = None
    min_match_score: Optional[int] = None


# CMS Schemas
class CMSPageCreate(BaseModel):
    slug: str
    title: str
    content_html: str = ""
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None

class CMSPageUpdate(BaseModel):
    title: Optional[str] = None
    content_html: Optional[str] = None
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None

class CMSPageOut(BaseModel):
    id: UUID
    slug: str
    title: str
    content_html: str
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    updated_by: UUID
    updated_at: datetime

    class Config:
        from_attributes = True

class CMSAssetCreate(BaseModel):
    type: str
    image_url: str
    linked_page: Optional[str] = None
    active_flag: bool = True

class CMSAssetOut(BaseModel):
    id: UUID
    type: str
    image_url: str
    linked_page: Optional[str] = None
    active_flag: bool
    created_at: datetime

    class Config:
        from_attributes = True


# Security Schemas
class LoginAttemptOut(BaseModel):
    id: UUID
    email: str
    ip_address: str
    success_flag: bool
    timestamp: datetime

    class Config:
        from_attributes = True

class AuditLogOut(BaseModel):
    id: UUID
    user_id: UUID
    action_type: str
    entity_type: str
    timestamp: datetime

    class Config:
        from_attributes = True

class SecuritySummary(BaseModel):
    total_login_attempts: int
    failed_logins: int
    successful_logins: int
    unique_ips_last_24h: int

# Analytics Schemas
class AnalyticsPlatformStats(BaseModel):
    total_users: int
    total_jobs: int
    active_jobs: int
    total_applications: int
    new_users_last_30_days: int
    applications_last_30_days: int
    total_revenue: float
    total_subscriptions: int
    active_companies: int
    platform_health: str

class UserDistributionStats(BaseModel):
    students: int
    jobseekers: int
    hr: int
    admin: int
    total: int

class MonthlyTrend(BaseModel):
    month: str
    count: int


# Rebuild for forward refs
UserOut.model_rebuild()
TokenResponse.model_rebuild()


# ── Public-facing job view (student / jobseeker only) ────────────────────────
# Deliberately excludes internal metadata: company object, company_id,
# created_by, external_apply_url, source_name, is_template.
class JobPublicView(BaseModel):
    id: UUID
    title: str
    location: Optional[str] = None
    type: str
    experience_min: int
    experience_max: int
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    salary_currency: str = "USD"
    skills: List[str] = []
    description: str
    company_name: str = "Confidential Employer"
    applicant_count: int = 0
    ai_match_score: Optional[int] = None
    has_applied: bool = False
    source_type: str = "internal"
    created_at: datetime

    class Config:
        from_attributes = True
