from __future__ import annotations
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID
from app.models import AppRole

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


# ── Analytics Distribution ────────────────────────


# ── Public-facing job view (student / jobseeker only) ────────────────────────
# Deliberately excludes internal metadata: company object, company_id,
# created_by, external_apply_url, source_name, is_template.

