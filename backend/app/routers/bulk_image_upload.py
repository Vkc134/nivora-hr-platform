# bulk_image_upload.py
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from datetime import datetime
import re
from typing import List, Optional

from app.models import User, AppRole, Job, Company
from app.models_image import ImageUploadLog
from app.auth_utils import require_role
from app.services.image_ocr_service import extract_text_from_image
from app.services.image_table_parser import parse_image_table_text

router = APIRouter()

MAX_IMAGE_SIZE = 10 * 1024 * 1024  # 10MB

def parse_experience_range(exp_str: str):
    """
    Helper to extract min/max years. Handles OCR errors like 'S' for '5'.
    """
    if not exp_str or len(exp_str) < 2:
        return 5, 10
        
    exp_str = exp_str.lower().replace('s', '5')
    
    # Extract numbers
    nums = re.findall(r'\d+', exp_str)
    if len(nums) >= 2:
        return int(nums[0]), int(nums[1])
    elif len(nums) == 1:
        val = int(nums[0])
        # If it says "8+ years" or "8 and above"
        if '+' in exp_str or 'above' in exp_str or 'more' in exp_str:
            return val, val + 5
        return val, val
    
    return 5, 10 # Default for this specific table

def extract_skills_from_title(title: str) -> List[str]:
    # Common tech stack keywords and modules from the user's table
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
            # Formatting
            if s == "service now" or s == "servicenow":
                found.append("ServiceNow")
            elif s == "sap":
                found.append("SAP")
            elif len(s) <= 4:
                found.append(s.upper())
            else:
                found.append(s.capitalize())
                
    # Special cases
    if "dba" in title_lower: found.append("Database")
    if "developer" in title_lower: found.append("Development")
    
    return list(set(found))

@router.post("/image-upload")
async def upload_jobs_via_image(
    file: UploadFile = File(...),
    current_user: User = Depends(require_role(AppRole.hr))
):
    """
    Accepts an image, performs OCR, parses the table, and creates job postings.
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
            detail=f"Processing failed: {str(e)}"
        )

    if not parsed_rows:
        return {
            "success": False,
            "message": "No job rows could be detected. Please ensure the image shows columns for S.No, Role, Experience, and Location."
        }

    # 3. Find User's Company
    user_company = await Company.find_one(Company.created_by == current_user.id)
    company_id = user_company.id if user_company else None
    company_name = user_company.name if user_company else "Our Company"

    # 4. Process jobs
    successful = 0
    failed = 0
    errors = []
    
    for row in parsed_rows:
        try:
            exp_min, exp_max = parse_experience_range(row.get('experience', ""))
            title = row['title']
            skills = extract_skills_from_title(title)
            
            # Identify the best company name:
            # 1. Name parsed from the image row
            # 2. HR's own company name
            # 3. Default "Our Company"
            row_company = row.get('company')
            final_company_name = row_company if row_company else (company_name or "Our Company")
            
            if not title:
                raise ValueError("Title extraction failed")

            job = Job(
                title=title,
                company_id=company_id,
                company_name=final_company_name,
                description=row['description'],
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
                "role": row.get('title', 'Unknown'),
                "message": str(e)
            })

    # 5. Audit Log
    try:
        log = ImageUploadLog(
            uploaded_by=current_user.id,
            total_detected=len(parsed_rows),
            success_count=successful,
            failed_count=failed
        )
        await log.insert()
    except:
        pass

    return {
        "success": successful > 0,
        "total_detected": len(parsed_rows),
        "successful": successful,
        "failed": failed,
        "errors": errors if failed > 0 else None
    }
