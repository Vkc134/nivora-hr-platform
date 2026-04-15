from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status, Request, BackgroundTasks
from typing import List, Optional
import json
import csv
import io
from datetime import datetime
from uuid import UUID

from app.models import Job, User, AppRole
from app.auth_utils import get_current_user, require_role
from app.audit_utils import log_action

router = APIRouter()

MAX_JOBS = 500
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB

@router.post("/bulk-upload")
async def bulk_upload_jobs(
    request: Request,
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    current_user: User = Depends(require_role(AppRole.hr))
):
    # 1. File size validation
    contents = await file.read()
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="File size exceeds 5MB limit"
        )
    
    # 2. Parse data
    jobs_data = []
    filename = file.filename.lower()
    
    try:
        if filename.endswith('.json'):
            jobs_data = json.loads(contents.decode('utf-8'))
            if not isinstance(jobs_data, list):
                raise ValueError("JSON must be a list of job objects")
        elif filename.endswith('.csv'):
            stream = io.StringIO(contents.decode('utf-8'))
            reader = csv.DictReader(stream)
            jobs_data = list(reader)
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Only .json and .csv files are supported"
            )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Error parsing file: {str(e)}"
        )

    # 3. Limit check
    if len(jobs_data) > MAX_JOBS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Maximum {MAX_JOBS} jobs allowed per upload"
        )

    # 4. Process jobs
    successful = 0
    failed = 0
    errors = []
    
    for i, job_row in enumerate(jobs_data):
        row_num = i + 1
        try:
            # Basic validation
            title = job_row.get('title')
            description = job_row.get('description')
            
            if not title or not description:
                raise ValueError("Title and Description are required")
            
            # Numeric validation
            try:
                exp_min = int(job_row.get('experience_min', 0))
                exp_max = int(job_row.get('experience_max', 5))
                if exp_min > exp_max:
                    raise ValueError("experience_min cannot be greater than experience_max")
            except (TypeError, ValueError) as e:
                raise ValueError(f"Invalid experience range: {str(e)}")

            try:
                sal_min = job_row.get('salary_min')
                sal_max = job_row.get('salary_max')
                
                # Convert to int if provided
                sal_min = int(sal_min) if sal_min and str(sal_min).strip() else None
                sal_max = int(sal_max) if sal_max and str(sal_max).strip() else None
                
                if sal_min is not None and sal_max is not None and sal_min > sal_max:
                    raise ValueError("salary_min cannot be greater than salary_max")
            except (TypeError, ValueError) as e:
                raise ValueError(f"Invalid salary range: {str(e)}")

            # Skills validation
            skills = job_row.get('skills', [])
            if isinstance(skills, str):
                # Handle pipe-separated string for CSV
                skills = [s.strip() for s in skills.split('|') if s.strip()]
            elif not isinstance(skills, list):
                raise ValueError("Skills must be a list (JSON) or pipe-separated string (CSV)")

            # Create Job object
            job = Job(
                title=title,
                description=description,
                experience_min=exp_min,
                experience_max=exp_max,
                salary_min=sal_min,
                salary_max=sal_max,
                skills=skills,
                department=job_row.get('department'),
                location=job_row.get('location'),
                type=job_row.get('type', 'full-time'),
                company_name=job_row.get('company_name'), # HR might specify company
                created_by=current_user.id,
                source_type="internal",
                status="active",
                is_active=True,
                created_at=datetime.utcnow()
            )
            
            await job.insert()
            successful += 1
            
        except Exception as e:
            failed += 1
            errors.append({
                "row_number": row_num,
                "message": str(e)
            })

    # 5. Notify candidates about bulk upload (single summary alert)
    if successful > 0:
        background_tasks.add_task(
            notify_candidates_about_bulk_jobs,
            successful_count=successful,
            company_name=current_user.company_id or "A company",
            exclude_user_id=current_user.id
        )

    return {
        "total_rows": len(jobs_data),
        "successful": successful,
        "failed": failed,
        "errors": errors
    }

async def notify_candidates_about_bulk_jobs(successful_count: int, company_name: str, exclude_user_id: UUID):
    try:
        from app.notify_utils import broadcast_notification
        from app.models import NotificationType, AppRole, User
        from app.services.email_service import send_email
        
        users = await User.find_all().to_list()
        
        for user in users:
            if user.role not in [AppRole.jobseeker, AppRole.student]:
                continue
            if str(user.id) == str(exclude_user_id):
                continue
                
            try:
                await broadcast_notification(
                    user_id=user.id,
                    title="Mass Hiring Alert! 🚀",
                    message=f"{successful_count} new jobs have just been posted! Check them out.",
                    notif_type=NotificationType.workflow,
                    action_url="/dashboard/jobs"
                )
            except Exception as e:
                print(f"WS bulk notification failed for {user.id}: {e}")
                
            try:
                await send_email(
                    to_email=user.email,
                    subject=f"Multiple New Jobs Available!",
                    body=f"Hi,\n\n{successful_count} new job openings have just been listed on Nexzibyte.\n\nLog in now to apply: http://localhost:8080/dashboard/jobs\n\nGood luck!",
                    user_id=user.id,
                    template_name="new_job_alert"
                )
            except Exception as e:
                print(f"Bulk Email failed for {user.id}: {e}")
    except Exception as e:
        print(f"Error notifying candidates about bulk jobs: {e}")
