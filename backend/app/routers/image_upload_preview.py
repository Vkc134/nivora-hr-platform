# image_upload_preview.py
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from datetime import datetime
import re
from typing import List, Optional, Dict, Any
from pydantic import BaseModel

from app.models import User, AppRole, Job, Company
from app.models_image import ImageUploadLog
from app.auth_utils import require_role
from app.services.image_ocr_service import extract_text_from_image
from app.services.image_table_parser import parse_image_table_text

router = APIRouter()

MAX_IMAGE_SIZE = 10 * 1024 * 1024  # 10MB

# --- Schemas ---

class JobPreviewItem(BaseModel):
    title: str
    experience: str
    location: str
    company: str
    description: Optional[str] = None

class JobConfirmRequest(BaseModel):
    jobs: List[JobPreviewItem]

# --- Helpers (Reused from bulk_image_upload.py) ---

def parse_experience_range(exp_str: str):
    if not exp_str or len(exp_str) < 2:
        return 5, 10
    exp_str = exp_str.lower().replace('s', '5')
    nums = re.findall(r'\d+', exp_str)
    if len(nums) >= 2:
        return int(nums[0]), int(nums[1])
    elif len(nums) == 1:
        val = int(nums[0])
        if '+' in exp_str or 'above' in exp_str or 'more' in exp_str:
            return val, val + 5
        return val, val
    return 5, 10

def extract_skills_from_title(title: str) -> List[str]:
    common_skills = [
        "oracle", "servicenow", "service now", "sap", "workday", "python", "java", "react", 
        "secops", "itsm", "hcm", "btp", "spm", "dba", "salesforce", "devops", 
        "aws", "azure", "docker", "kubernetes", "cloud", "hrms", "cmdb",
        "hrsd", "itom", "irm", "studio", "integration", "app programming", "fi"
    ]
    title_lower = title.lower()
    found = []
    for s in common_skills:
        if s in title_lower:
            if s == "service now" or s == "servicenow":
                found.append("ServiceNow")
            elif s == "sap":
                found.append("SAP")
            elif len(s) <= 4:
                found.append(s.upper())
            else:
                found.append(s.capitalize())
    if "dba" in title_lower: found.append("Database")
    if "developer" in title_lower: found.append("Development")
    return list(set(found))

# --- Endpoints ---

@router.post("/image-preview")
async def get_image_preview(
    file: UploadFile = File(...),
    current_user: User = Depends(require_role(AppRole.hr))
):
    """
    Returns detected rows WITHOUT inserting into the database.
    """
    # 1. Validation
    filename = file.filename.lower()
    if not filename.endswith(('.png', '.jpg', '.jpeg')):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only .png, .jpg, and .jpeg files are supported"
        )
    
    contents = await file.read()
    if len(contents) > MAX_IMAGE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="File size exceeds 10MB limit"
        )

    # 2. Extract and Parse
    try:
        raw_text = await extract_text_from_image(contents)
        parsed_rows = await parse_image_table_text(raw_text)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"OCR or Parsing failed: {str(e)}"
        )

    return {"detected_jobs": parsed_rows}

@router.post("/image-confirm")
async def confirm_image_upload(
    data: JobConfirmRequest,
    current_user: User = Depends(require_role(AppRole.hr))
):
    """
    Saves the confirmed job list using existing logic.
    """
    # 1. Find User's Company
    user_company = await Company.find_one(Company.created_by == current_user.id)
    company_id = user_company.id if user_company else None
    company_name = user_company.name if user_company else "Our Company"

    # 2. Process jobs
    successful = 0
    failed = 0
    errors = []
    
    for job_data in data.jobs:
        try:
            row = job_data.model_dump()
            exp_min, exp_max = parse_experience_range(row.get('experience', ""))
            title = row['title']
            skills = extract_skills_from_title(title)
            
            row_company = row.get('company')
            final_company_name = row_company if row_company and row_company != "Our Company" else (company_name or "Our Company")
            
            if not title:
                raise ValueError("Title is required")

            job = Job(
                title=title,
                company_id=company_id,
                company_name=final_company_name,
                description=row.get('description') or f"Internal Job Posting\nRole: {title}\nExperience: {row.get('experience')}\nLocation: {row.get('location')}\nCompany: {final_company_name}",
                experience_min=exp_min,
                experience_max=exp_max,
                location=row.get('location', 'Remote'),
                skills=skills,
                type="full-time",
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
                "role": job_data.title or "Unknown",
                "message": str(e)
            })

    # 3. Audit Log
    try:
        log = ImageUploadLog(
            uploaded_by=current_user.id,
            total_detected=len(data.jobs),
            success_count=successful,
            failed_count=failed
        )
        await log.insert()
    except:
        pass

    return {
        "success": successful > 0,
        "total_attempted": len(data.jobs),
        "successful": successful,
        "failed": failed,
        "errors": errors if failed > 0 else None
    }
