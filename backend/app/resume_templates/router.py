from fastapi import APIRouter, Depends, HTTPException
from app.auth_utils import get_current_user, require_role
from app.models import User, AppRole, Profile
from app.resume_optimizer.models import ResumeOptimizerSession
from app.resume_templates.schemas import GenerateTemplateRequest, GenerateTemplateResponse, PreviewTemplateResponse, SaveTemplateRequest, SaveTemplateResponse
from app.resume_templates.template_engine import template_engine
import uuid

router = APIRouter()

@router.post("/generate", response_model=GenerateTemplateResponse)
async def generate_resume_template(
    request: GenerateTemplateRequest,
    current_user: User = Depends(require_role(AppRole.student, AppRole.jobseeker))
):
    try:
        session_id = uuid.UUID(request.session_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid session_id format")

    # Fetch session
    session = await ResumeOptimizerSession.find_one(
        ResumeOptimizerSession.id == session_id,
        ResumeOptimizerSession.user_id == current_user.id
    )
    
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
        
    # Fetch user's profile to get name and basic info
    profile = await Profile.find_one(Profile.user_id == current_user.id)
    
    # Parse the resume textual content
    sections = template_engine.parse_resume_sections(session.optimized_resume)
    
    # Determine the best default name (AI Extracted -> Profile -> John Doe)
    default_name = "John Doe"
    if hasattr(session, 'candidate_name') and session.candidate_name and session.candidate_name != "Unknown":
        default_name = session.candidate_name
    elif profile and getattr(profile, 'full_name', ''):
        default_name = profile.full_name
        
    context_data = {
        "name": request.full_name_override if request.full_name_override else default_name,
        "title": profile.headline if profile and getattr(profile, 'headline', '') else "Professional",
        "phone": profile.mobile_number if profile and getattr(profile, 'mobile_number', '') else (profile.mobile if profile and getattr(profile, 'mobile', '') else ""),
        "email": current_user.email,
        "linkedin": profile.linkedin_url if profile and getattr(profile, 'linkedin_url', '') else "",
        "location": profile.location if profile and getattr(profile, 'location', '') else "",
        "summary": sections["summary"],
        "skills": sections["skills"],
        "experience": sections["experience"],
        "education": sections["education"],
        "certifications": ", ".join(profile.certifications) if profile and hasattr(profile, 'certifications') and profile.certifications else sections["certifications"]
    }
    
    try:
        download_url = template_engine.fill_template(request.template, context_data)
        return GenerateTemplateResponse(download_url=download_url)
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/save", response_model=SaveTemplateResponse)
async def save_resume_template(
    request: SaveTemplateRequest,
    current_user: User = Depends(require_role(AppRole.student, AppRole.jobseeker))
):
    try:
        session_id = uuid.UUID(request.session_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid session_id format")

    session = await ResumeOptimizerSession.find_one(
        ResumeOptimizerSession.id == session_id,
        ResumeOptimizerSession.user_id == current_user.id
    )
    
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
        
    profile = await Profile.find_one(Profile.user_id == current_user.id)
    if not profile:
        raise HTTPException(status_code=404, detail="User profile not found")
        
    sections = template_engine.parse_resume_sections(session.optimized_resume)
    
    # Determine the best default name
    default_name = "John Doe"
    if hasattr(session, 'candidate_name') and session.candidate_name and session.candidate_name != "Unknown":
        default_name = session.candidate_name
    elif profile and getattr(profile, 'full_name', ''):
        default_name = profile.full_name
        
    context_data = {
        "name": request.full_name_override if request.full_name_override else default_name,
        "title": profile.headline if getattr(profile, 'headline', '') else "Professional",
        "phone": profile.mobile_number if getattr(profile, 'mobile_number', '') else (profile.mobile if getattr(profile, 'mobile', '') else ""),
        "email": current_user.email,
        "linkedin": profile.linkedin_url if getattr(profile, 'linkedin_url', '') else "",
        "location": profile.location if getattr(profile, 'location', '') else "",
        "summary": sections["summary"],
        "skills": sections["skills"],
        "experience": sections["experience"],
        "education": sections["education"],
        "certifications": ", ".join(profile.certifications) if hasattr(profile, 'certifications') and profile.certifications else sections["certifications"]
    }
    
    try:
        download_url = template_engine.fill_template(request.template, context_data)
        
        # Update user's profile with this resume URL so they can apply to jobs with it
        profile.resume_url = download_url
        profile.resume_name = f"Optimized_Resume_{request.template}.docx"
        
        # Also update full_name if overridden
        if request.full_name_override:
            profile.full_name = request.full_name_override
            
        await profile.save()
        
        return SaveTemplateResponse(
            message="Resume generated and saved to your profile successfully.",
            resume_url=download_url
        )
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/preview_data", response_model=PreviewTemplateResponse)
async def get_preview_data(
    session_id: str,
    current_user: User = Depends(require_role(AppRole.student, AppRole.jobseeker))
):
    try:
        parsed_session_id = uuid.UUID(session_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid session_id format")

    session = await ResumeOptimizerSession.find_one(
        ResumeOptimizerSession.id == parsed_session_id,
        ResumeOptimizerSession.user_id == current_user.id
    )
    
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
        
    profile = await Profile.find_one(Profile.user_id == current_user.id)
    sections = template_engine.parse_resume_sections(session.optimized_resume)
    
    # Determine the best default name
    default_name = "John Doe"
    if hasattr(session, 'candidate_name') and session.candidate_name and session.candidate_name != "Unknown":
        default_name = session.candidate_name
    elif profile and getattr(profile, 'full_name', ''):
        default_name = profile.full_name
        
    context_data = {
        "name": default_name,
        "title": profile.headline if profile and getattr(profile, 'headline', '') else "Professional",
        "phone": profile.mobile_number if profile and getattr(profile, 'mobile_number', '') else (profile.mobile if profile and getattr(profile, 'mobile', '') else ""),
        "email": current_user.email,
        "linkedin": profile.linkedin_url if profile and getattr(profile, 'linkedin_url', '') else "",
        "location": profile.location if profile and getattr(profile, 'location', '') else "",
        "summary": sections["summary"],
        "skills": sections["skills"],
        "experience": sections["experience"],
        "education": sections["education"],
        "certifications": ", ".join(profile.certifications) if profile and hasattr(profile, 'certifications') and profile.certifications else sections["certifications"]
    }
    
    return PreviewTemplateResponse(**context_data)
