from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from fastapi.responses import FileResponse
from typing import List, Optional
from uuid import UUID
from pathlib import Path
from app.auth_utils import get_current_user, require_role
from app.models import User, AppRole
from app.resume_optimizer import service, schemas, parser
from app.resume_optimizer.models import ResumeOptimizerSession

router = APIRouter()

@router.post("/analyze", response_model=schemas.ResumeAnalyzeResponse)
async def analyze_resume(
    resume_file: Optional[UploadFile] = File(None),
    resume_text: Optional[str] = Form(None),
    job_description: str = Form(...),
    current_user: User = Depends(require_role(AppRole.student, AppRole.jobseeker))
):
    """Analyze resume against specific JD using AI analysis and text extraction."""
    extracted_text = ""
    if resume_file:
        extracted_text = await parser.parse_upload_file(resume_file)
    elif resume_text:
        extracted_text = resume_text
    else:
        raise HTTPException(status_code=400, detail="Missing resume input.")
        
    session = await service.analyze_resume(current_user.id, extracted_text, job_description)
    
    # AI result format mapping
    result = {
        "session_id": session.id,
        "match_score": session.match_score,
        "projected_score": session.projected_score,
        "missing_skills": session.missing_skills,
        "matched_skills": session.matched_skills,
        "suggestions": session.suggestions,
        "rewritten_bullet_points": session.rewritten_bullet_points,
        "optimized_resume": session.optimized_resume
    }

    return result

@router.get("/{session_id}", response_model=schemas.ResumeSessionResponse)
async def get_session(
    session_id: UUID, 
    current_user: User = Depends(require_role(AppRole.student, AppRole.jobseeker))
):
    """Retrieve full resume optimization session details and version history."""
    session = await service.get_session(session_id, current_user.id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found.")
    return session

@router.post("/apply-edit", response_model=schemas.ResumeSessionResponse)
async def apply_edit(
    request: schemas.ApplyEditRequest,
    current_user: User = Depends(require_role(AppRole.student, AppRole.jobseeker))
):
    """Save an edit to the optimized resume and create a new history version."""
    session = await service.apply_edit(
        request.session_id, 
        current_user, 
        request.new_text, 
        request.change_summary
    )
    if not session:
        raise HTTPException(status_code=404, detail="Session not found.")
    return session

@router.post("/{session_id}/revert", response_model=schemas.ResumeSessionResponse)
async def revert_version(
    session_id: UUID,
    version_id: UUID = Form(...),
    current_user: User = Depends(require_role(AppRole.student, AppRole.jobseeker))
):
    """Revert the resume to a previous version from session history."""
    session = await service.revert_version(session_id, current_user, version_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session or Version not found.")
    return session

@router.get("/{session_id}/download")
async def download_resume(
    session_id: UUID,
    format: str = "docx",
    current_user: User = Depends(require_role(AppRole.student, AppRole.jobseeker))
):
    """Generate and serve the optimized resume file."""
    print(f"Download request: session={session_id}, format={format}, user={current_user.email}")
    session = await service.get_session(session_id, current_user.id)
    if not session:
        print(f"Session {session_id} not found for user {current_user.id}")
        raise HTTPException(status_code=404, detail="Session not found.")
        
    download_info = await service.prepare_download_v2(session.id, format)
    if not download_info or not download_info.get("path"):
        print(f"Failed to prepare download for {session_id}")
        raise HTTPException(status_code=500, detail="Failed to generate download file.")
        
    file_path = Path(download_info["path"])
    if not file_path.exists():
        print(f"Generated file not found at {file_path}")
        raise HTTPException(status_code=404, detail="Generated file not found on server.")
        
    # Extract user's full name from Profile to use in filename
    from app.models import Profile
    profile = await Profile.find_one(Profile.user_id == current_user.id)
    full_name = profile.full_name if profile and profile.full_name else ""
    
    clean_name = full_name.replace(" ", "_").strip() if full_name else "Optimized"
    download_filename = f"{clean_name}_Resume_Optimized.{format}"
    
    media_types = {
        "docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "pdf": "application/pdf"
    }
    
    print(f"Serving file: {file_path} as {download_filename}")
    return FileResponse(
        path=str(file_path),
        filename=download_filename,
        media_type=media_types.get(format, "application/octet-stream")
    )

@router.post("/preview-match")
async def preview_match(
    job_id: UUID = Form(...),
    resume_file: Optional[UploadFile] = File(None),
    current_user: User = Depends(get_current_user)
):
    """Calculate AI match score for a preview (before applying)."""
    from app.models import Job, Profile
    from app.services.resume_parser import parse_resume
    from app.services.match_engine import calculate_ai_match_score, match_label
    import os
    import shutil

    job = await Job.find_one(Job.id == job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    profile = await Profile.find_one(Profile.user_id == current_user.id)
    
    if resume_file:
        # Temp save and parse
        os.makedirs("uploads/temp", exist_ok=True)
        # Use a safe filename
        safe_filename = "".join([c for c in resume_file.filename if c.isalnum() or c in "._-"])
        file_path = f"uploads/temp/preview_{current_user.id}_{safe_filename}"
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(resume_file.file, buffer)
        
        try:
            parsed = parse_resume(file_path)
            # Create a virtual profile for matching
            temp_profile = profile.model_dump() if profile else {}
            # Update with parsed fields
            for key, val in parsed.items():
                if val:
                    temp_profile[key] = val
            
            score = calculate_ai_match_score(temp_profile, job)
        finally:
            if os.path.exists(file_path):
                os.remove(file_path)
    else:
        # Use existing profile
        if not profile:
            return {"score": 0, "label": "No Profile Found"}
        score = calculate_ai_match_score(profile, job)

    return {
        "score": score,
        "label": match_label(score)
    }

@router.post("/generate-cover-letter")
async def generate_cover_letter(
    job_id: UUID = Form(...),
    resume_file: Optional[UploadFile] = File(None),
    current_user: User = Depends(get_current_user)
):
    """Generate a tailored cover letter using AI analysis of Resume + JD."""
    from app.models import Job, Profile
    from app.services.resume_parser import parse_resume, extract_text
    from app.resume_optimizer.ai_engine import generate_cover_letter_ai
    import os
    import shutil

    job = await Job.find_one(Job.id == job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    profile = await Profile.find_one(Profile.user_id == current_user.id)
    
    resume_text = ""
    if resume_file:
        # 1. New resume upload
        os.makedirs("uploads/temp", exist_ok=True)
        safe_filename = "".join([c for c in resume_file.filename if c.isalnum() or c in "._-"])
        file_path = f"uploads/temp/cl_{current_user.id}_{safe_filename}"
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(resume_file.file, buffer)
        
        try:
            resume_text = extract_text(file_path)
        finally:
            if os.path.exists(file_path):
                os.remove(file_path)
    else:
        # 2. Use profile resume
        if profile and profile.resume_url:
            full_path = profile.resume_url.lstrip("/")
            if os.path.exists(full_path):
                resume_text = extract_text(full_path)
        
        # Fallback to profile bio if no resume text found
        if not resume_text and profile:
            resume_text = f"Name: {profile.full_name}\nBio: {profile.bio}\nSkills: {', '.join(profile.skills or [])}\nExperience: {profile.experience_years} years"

    if not resume_text:
        raise HTTPException(status_code=400, detail="Could not extract resume information to generate letter.")

    cover_letter = generate_cover_letter_ai(resume_text, job.description)
    return {"cover_letter": cover_letter}
