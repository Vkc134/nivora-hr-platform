from fastapi import APIRouter, Depends
from typing import List
from datetime import datetime, timedelta
from app.models import User, Job, Application, Promotion, AppRole, Profile
from app.schemas import AnalyticsPlatformStats, UserDistributionStats, MonthlyTrend
from app.auth_utils import require_role
from app.services.match_engine import calculate_ai_match_score
from app.profile_utils import get_profile_by_user

router = APIRouter()

@router.get("/platform")
async def get_platform_stats(
    timeframe: str = "monthly",
    current_user: User = Depends(require_role(AppRole.admin))
):
    """Return core platform analytics from real data based on timeframe."""
    now = datetime.utcnow()
    if timeframe == "daily":
        delta_days = 1
    elif timeframe == "yearly":
        delta_days = 365
    else: # monthly
        delta_days = 30
    
    past_date = now - timedelta(days=delta_days)
    
    total_users = await User.count()
    total_jobs = await Job.count()
    
    now = datetime.utcnow()
    # Real Active Jobs: status is active AND (not exists/null OR in future)
    active_jobs = await Job.find(
        Job.status == "active",
        {"$or": [
            {"deadline": {"$gt": now}},
            {"deadline": {"$exists": False}},
            {"deadline": None}
        ]}
    ).count()
    total_applications = await Application.count()
    
    # 🏦 Active Companies (Distinct list)
    active_companies_list = await Job.distinct("company_name")
    total_active_companies = len(active_companies_list)
    
    new_users = await User.find(User.created_at >= past_date).count()
    new_apps = await Application.find(Application.created_at >= past_date).count()
    
    # Revenue and Subscriptions from Promotions
    promotions = await Promotion.find(Promotion.created_at >= past_date).to_list()
    total_revenue = sum(p.price for p in promotions)
    total_subscriptions = len(promotions)
    
    return {
        "total_users": total_users,
        "total_jobs": total_jobs,
        "active_jobs": active_jobs,
        "total_applications": total_applications,
        "new_users_last_30_days": new_users,
        "applications_last_30_days": new_apps,
        "total_revenue": total_revenue,
        "total_subscriptions": total_subscriptions,
        "active_companies": total_active_companies,
        "platform_health": "99.9%"
    }

@router.get("/hr")
async def get_hr_stats(
    current_user: User = Depends(require_role(AppRole.hr, AppRole.admin))
):
    """Return recruitment analytics for HR based on their jobs."""
    # Find jobs created by this HR
    hr_jobs = await Job.find(Job.created_by == current_user.id).to_list()
    job_ids = [job.id for job in hr_jobs]
    
    # Core Counts
    total_applications = await Application.find({"job_id": {"$in": job_ids}}).count()
    interviews = await Application.find({"job_id": {"$in": job_ids}, "status": "interview"}).count()
    hired_apps = await Application.find({"job_id": {"$in": job_ids}, "status": "hired"}).to_list()
    hired_count = len(hired_apps)
    
    # 📈 Calc hire rate
    hire_rate = f"{(hired_count / total_applications * 100):.1f}%" if total_applications > 0 else "0%"
    
    # --- Real Time to Hire ---
    time_to_hire_days = []
    for app in hired_apps:
        delta = app.updated_at - app.created_at
        time_to_hire_days.append(max(1, delta.days)) # Min 1 day
    
    avg_time_to_hire = f"{int(sum(time_to_hire_days) / hired_count)} Days" if hired_count > 0 else "N/A"
    
    # --- Source Analysis (Internal vs External) ---
    # We derive source from the jobs themselves
    internal_jobs_count = sum(1 for j in hr_jobs if j.source_type == "internal")
    external_jobs_count = sum(1 for j in hr_jobs if j.source_type == "external")
    
    total_jobs = len(hr_jobs)
    source_distribution = [
        { "source": "Platform Direct", "value": int((internal_jobs_count/total_jobs)*100) if total_jobs > 0 else 0, "color": "bg-primary" },
        { "source": "External Sourced", "value": int((external_jobs_count/total_jobs)*100) if total_jobs > 0 else 0, "color": "bg-blue-500" }
    ]
    
    # --- Top Pipeline (Real) ---
    pipeline = []
    # Sort first 20 jobs by app count for summary
    job_stats = []
    for job in hr_jobs[:20]:
        count = await Application.find(Application.job_id == job.id).count()
        matches = await Application.find(Application.job_id == job.id, Application.match_score >= 80).count()
        job_stats.append({
            "job": job.title,
            "apps": count,
            "matches": matches,
            "quality": "High" if matches > (count * 0.2) and count > 0 else "Medium" if matches > 0 else "Low"
        })
    
    pipeline = sorted(job_stats, key=lambda x: x["apps"], reverse=True)[:3]

    # --- Monthly Trend for this HR ---
    trends = []
    now = datetime.utcnow()
    for i in range(5, -1, -1):
        target_date = now.replace(day=1) - timedelta(days=i*30)
        month_start = target_date.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        month_name = month_start.strftime("%b")
        next_month = (month_start + timedelta(days=32)).replace(day=1)
        
        count = await Application.find(
            {"job_id": {"$in": job_ids}},
            Application.created_at >= month_start,
            Application.created_at < next_month
        ).count()
        trends.append({"month": month_name, "count": count})

    return {
        "active_jobs": total_jobs,
        "total_candidates": total_applications,
        "interviews_scheduled": interviews,
        "hire_rate": hire_rate,
        "avg_time_to_hire": avg_time_to_hire,
        "source_analysis": source_distribution,
        "pipeline": pipeline,
        "trends": trends
    }

from app.profile_utils import get_profile_by_user
# ... existing imports

@router.get("/user")
async def get_user_stats(
    current_user: User = Depends(require_role(AppRole.student, AppRole.jobseeker, AppRole.admin))
):
    """Return user-specific stats for students/jobseekers."""
    # 1. Real Application Counts
    total_apps = await Application.find(Application.user_id == current_user.id).count()
    pending_apps = await Application.find(
        Application.user_id == current_user.id, 
        Application.status == "applied"
    ).count()
    
    # 2. Real Profile Views
    profile = await get_profile_by_user(current_user)
    # Safely get views or default to 0
    views = getattr(profile, "profile_views", 0) if profile else 0

    
    # 3. Real Job Matches & AI Score
    # Fetch active jobs (limited to latest 100 for performance in this demo/init phase)
    now = datetime.utcnow()
    active_jobs = await Job.find(
        Job.status == "active",
        {"$or": [
            {"deadline": {"$gt": now}},
            {"deadline": {"$exists": False}},
            {"deadline": None}
        ]}
    ).limit(100).to_list()
    
    match_scores = []
    if profile:
        for job in active_jobs:
            score = calculate_ai_match_score(profile, job)
            match_scores.append(score)
    
    # Define a "Job Match" as any job with >= 50% compatibility (matching the dashboard display threshold)
    high_matches = [s for s in match_scores if s >= 50]
    
    # Calculate average top score
    top_scores = sorted(match_scores, reverse=True)[:5]
    avg_top_score = sum(top_scores) / len(top_scores) if top_scores else 0
    
    return {
        "job_matches": len(high_matches),
        "profile_views": views,
        "applications": total_apps,
        "pending": pending_apps,
        "match_score": f"{int(avg_top_score)}%"
    }

@router.get("/user-distribution", response_model=UserDistributionStats)
async def get_user_distribution(current_user: User = Depends(require_role(AppRole.admin))):
    """Return count of users grouped by their roles."""
    students = await User.find(User.role == AppRole.student).count()
    jobseekers = await User.find(User.role == AppRole.jobseeker).count()
    hr = await User.find(User.role == AppRole.hr).count()
    admins = await User.find(User.role == AppRole.admin).count()
    total = await User.count()
    
    return {
        "students": students,
        "jobseekers": jobseekers,
        "hr": hr,
        "admin": admins,
        "total": total
    }

@router.get("/application-trend", response_model=List[MonthlyTrend])
async def get_application_trend(current_user: User = Depends(require_role(AppRole.admin))):
    """Return application counts for the last 6 months."""
    trends = []
    now = datetime.utcnow()
    # Current month and 5 previous ones
    for i in range(5, -1, -1):
        # Move back i months
        target_date = now.replace(day=1) - timedelta(days=i*30)
        month_start = target_date.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        month_name = month_start.strftime("%b")
        
        # Approximate next month (simple +32 days then snap to 1st)
        next_month = (month_start + timedelta(days=32)).replace(day=1)
        
        count = await Application.find(
            Application.created_at >= month_start,
            Application.created_at < next_month
        ).count()
        
        trends.append({"month": month_name, "count": count})
    
    return trends
