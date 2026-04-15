from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
from datetime import datetime, timedelta
from app.models import User, LoginAttempt, AuditLog, AppRole
from app.schemas import LoginAttemptOut, AuditLogOut, SecuritySummary
from app.auth_utils import require_role

router = APIRouter()

@router.get("/login-attempts", response_model=List[LoginAttemptOut])
async def get_login_attempts(
    current_user: User = Depends(require_role(AppRole.admin))
):
    """Fetch latest 50 LoginAttempt documents."""
    return await LoginAttempt.find_all().sort(-LoginAttempt.timestamp).limit(50).to_list()

@router.get("/audit-logs", response_model=List[AuditLogOut])
async def get_audit_logs(
    current_user: User = Depends(require_role(AppRole.admin))
):
    """Fetch latest 100 AuditLog documents."""
    return await AuditLog.find_all().sort(-AuditLog.timestamp).limit(100).to_list()

@router.get("/summary", response_model=SecuritySummary)
async def get_security_summary(
    current_user: User = Depends(require_role(AppRole.admin))
):
    """Return aggregated security statistics."""
    total_attempts = await LoginAttempt.count()
    failed_attempts = await LoginAttempt.find(LoginAttempt.success_flag == False).count()
    successful_attempts = await LoginAttempt.find(LoginAttempt.success_flag == True).count()
    
    # Unique IPs in last 24h
    time_24h_ago = datetime.utcnow() - timedelta(days=1)
    recent_attempts = await LoginAttempt.find(LoginAttempt.timestamp >= time_24h_ago).to_list()
    unique_ips = len(set(attempt.ip_address for attempt in recent_attempts))
    
    return {
        "total_login_attempts": total_attempts,
        "failed_logins": failed_attempts,
        "successful_logins": successful_attempts,
        "unique_ips_last_24h": unique_ips
    }

@router.delete("/login-attempts")
async def clear_login_attempts(
    current_user: User = Depends(require_role(AppRole.admin))
):
    """Delete all login attempts from the database."""
    await LoginAttempt.find_all().delete()
    return {"message": "All login attempts cleared"}

@router.delete("/audit-logs")
async def clear_audit_logs(
    current_user: User = Depends(require_role(AppRole.admin))
):
    """Delete all audit logs from the database."""
    await AuditLog.find_all().delete()
    return {"message": "All audit logs cleared"}
