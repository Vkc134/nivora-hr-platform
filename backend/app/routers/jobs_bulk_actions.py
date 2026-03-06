from fastapi import APIRouter, Depends, HTTPException, status, Request
from typing import List
from uuid import UUID
from pydantic import BaseModel

from app.models import User, Job, AppRole
from app.auth_utils import require_role
from app.audit_utils import log_action

router = APIRouter()

class BulkJobDeleteRequest(BaseModel):
    job_ids: List[UUID]

class BulkJobStatusUpdateRequest(BaseModel):
    job_ids: List[UUID]
    status: str

@router.post("/bulk/delete")
async def bulk_delete_jobs(
    data: BulkJobDeleteRequest,
    request: Request,
    current_user: User = Depends(require_role(AppRole.hr, AppRole.admin))
):
    """
    Delete multiple jobs at once. Only creator or admin can delete.
    """
    deleted_count = 0
    errors = []
    
    for job_id in data.job_ids:
        job = await Job.find_one(Job.id == job_id)
        if not job:
            errors.append(f"Job {job_id} not found")
            continue
            
        if job.created_by != current_user.id and current_user.role != AppRole.admin:
            errors.append(f"Not authorized to delete job {job_id}")
            continue
            
        await job.delete()
        deleted_count += 1
        
        await log_action(
            user_id=current_user.id,
            action_type="JOB_BULK_DELETED",
            entity_type="JOB",
            entity_id=job.id,
            request=request
        )
        
    return {
        "success": True,
        "message": f"Successfully deleted {deleted_count} jobs",
        "deleted_count": deleted_count,
        "errors": errors if errors else None
    }

@router.post("/bulk/status")
async def bulk_update_job_status(
    data: BulkJobStatusUpdateRequest,
    request: Request,
    current_user: User = Depends(require_role(AppRole.hr, AppRole.admin))
):
    """
    Update status of multiple jobs at once (active, paused, closed).
    Only creator or admin can update.
    """
    updated_count = 0
    errors = []
    
    if data.status not in ["active", "paused", "closed", "draft"]:
        raise HTTPException(status_code=400, detail="Invalid status")
        
    for job_id in data.job_ids:
        job = await Job.find_one(Job.id == job_id)
        if not job:
            errors.append(f"Job {job_id} not found")
            continue
            
        if job.created_by != current_user.id and current_user.role != AppRole.admin:
            errors.append(f"Not authorized to update job {job_id}")
            continue
            
        job.status = data.status
        await job.save()
        updated_count += 1
        
        await log_action(
            user_id=current_user.id,
            action_type="JOB_BULK_STATUS_UPDATED",
            entity_type="JOB",
            entity_id=job.id,
            request=request
        )
        
    return {
        "success": True,
        "message": f"Successfully updated status for {updated_count} jobs",
        "updated_count": updated_count,
        "errors": errors if errors else None
    }
