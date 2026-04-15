import os
import asyncio
from datetime import datetime
from uuid import UUID, uuid4
from typing import List, Optional, Dict, Any
from app.resume_optimizer.models import ResumeOptimizerSession, ResumeVersion
from app.resume_optimizer import ai_engine, parser, exporter
from app.models import User

async def analyze_resume(user_id: UUID, resume_text: str, job_description: str) -> ResumeOptimizerSession:
    """Analyze resume with JD using OpenRouter AI and save session."""
    from app.services.match_engine import calculate_ai_match_score
    from app.services.resume_parser import extract_skills, extract_experience

    # --- 1. Extract skills reliably via regex (always works, no API needed) ---
    resume_skills_raw  = extract_skills(resume_text)
    jd_skills_raw      = extract_skills(job_description)
    resume_experience  = extract_experience(resume_text)

    # Normalize helper
    def _norm(s):
        return s.lower().strip()

    resume_skill_set = {_norm(s) for s in resume_skills_raw}
    jd_skill_set     = {_norm(s) for s in jd_skills_raw}

    # Baseline skill analysis (always available)
    baseline_matched  = [s for s in jd_skills_raw if _norm(s) in resume_skill_set]
    baseline_missing  = [s for s in jd_skills_raw if _norm(s) not in resume_skill_set]

    # --- 2. Run AI analysis in background thread ---
    loop = asyncio.get_event_loop()
    ai_result = await loop.run_in_executor(None, ai_engine.analyze_resume_jd, resume_text, job_description)

    # --- 3. Merge AI results with baseline (AI wins if it has data) ---
    matched_skills = ai_result.get("matched_skills") or baseline_matched
    missing_skills = ai_result.get("missing_skills") or baseline_missing

    # If AI gave skills not caught by regex, add them
    if ai_result.get("matched_skills") and baseline_matched:
        ai_matched_set = {_norm(s) for s in ai_result["matched_skills"]}
        extra_matched  = [s for s in baseline_matched if _norm(s) not in ai_matched_set]
        matched_skills = list(ai_result["matched_skills"]) + extra_matched

    if ai_result.get("missing_skills") and baseline_missing:
        ai_missing_set = {_norm(s) for s in ai_result["missing_skills"]}
        extra_missing  = [s for s in baseline_missing if _norm(s) not in ai_missing_set]
        missing_skills = list(ai_result["missing_skills"]) + extra_missing

    # --- 4. Calculate BEFORE score (current resume) ---
    pseudo_profile_before = {
        "skills": resume_skills_raw,
        "experience_years": resume_experience,
        "bio": resume_text[:100],
        "resume_url": "exists"
    }
    dummy_job = None
    try:
        from app.models.job import Job
        dummy_job = Job(
            title="Analysis Target",
            description=job_description,
            skills=jd_skills_raw
        )
    except Exception:
        pass

    before_score = calculate_ai_match_score(pseudo_profile_before, dummy_job) if dummy_job else 0

    # Blend with AI score if available
    ai_raw_score = ai_result.get("match_score", 0)
    if ai_raw_score > 0:
        before_score = int((before_score * 0.7) + (ai_raw_score * 0.3))

    # --- 5. Calculate PROJECTED (after optimization) score ---
    # Assume optimization adds all currently missing skills
    optimized_skills = list(set(resume_skills_raw) | set(jd_skills_raw))
    pseudo_profile_after = {
        "skills": optimized_skills,
        "experience_years": resume_experience,
        "bio": resume_text[:100],
        "resume_url": "exists"
    }
    projected_score = calculate_ai_match_score(pseudo_profile_after, dummy_job) if dummy_job else min(before_score + 20, 95)
    # Cap the projected improvement to be realistic (max +30 pts gain)
    projected_score = min(projected_score, before_score + 30, 95)

    session = ResumeOptimizerSession(
        user_id=user_id,
        candidate_name=ai_result.get("candidate_name", None),
        resume_original=resume_text,
        job_description=job_description,
        match_score=before_score,
        projected_score=projected_score,
        missing_skills=missing_skills,
        matched_skills=matched_skills,
        suggestions=ai_result.get("suggestions", []),
        rewritten_bullet_points=ai_result.get("rewritten_bullet_points", []),
        optimized_resume=ai_result.get("optimized_resume", resume_text),
        version_history=[{
            "version_id": str(uuid4()),
            "resume_content": resume_text,
            "changes_made": "Initial original resume",
            "created_at": datetime.utcnow().isoformat()
        }]
    )

    await session.insert()
    return session


async def apply_edit(session_id: UUID, user: User, new_text: str, change_summary: str) -> ResumeOptimizerSession:
    """Apply an edit (manual or suggestion accept) and update version history."""
    print(f"apply_edit: session_id={session_id}, user_id={user.id}")
    try:
        session = await ResumeOptimizerSession.find_one(
            ResumeOptimizerSession.id == session_id,
            ResumeOptimizerSession.user_id == user.id
        )
        
        if not session:
            print(f"apply_edit: session not found for id={session_id} and user={user.id}")
            return None
        
        # Store old version
        new_version_id = str(uuid4())
        version_entry = {
            "version_id": new_version_id,
            "resume_content": new_text,
            "changes_made": change_summary,
            "created_at": datetime.utcnow().isoformat()
        }
        
        session.optimized_resume = new_text
        session.version_history.append(version_entry)
        session.updated_at = datetime.utcnow()
        
        await session.save()
        print(f"apply_edit: success for session={session_id}")
        return session
    except Exception as e:
        print(f"apply_edit: error={e}")
        import traceback
        traceback.print_exc()
        raise e

async def revert_version(session_id: UUID, user: User, version_id: UUID) -> ResumeOptimizerSession:
    """Revert resume to a previous version in history."""
    session = await ResumeOptimizerSession.find_one(
        ResumeOptimizerSession.id == session_id,
        ResumeOptimizerSession.user_id == user.id
    )
    
    if not session:
        return None
    
    # Find version
    target_version = None
    for v in session.version_history:
        if v["version_id"] == version_id:
            target_version = v
            break
            
    if not target_version:
        return None
        
    # Revert
    session.optimized_resume = target_version["resume_content"]
    session.updated_at = datetime.utcnow()
    
    await session.save()
    return session

async def get_session(session_id: UUID, user_id: UUID) -> ResumeOptimizerSession:
    """Fetch user-specific session info."""
    return await ResumeOptimizerSession.find_one(
        ResumeOptimizerSession.id == session_id,
        ResumeOptimizerSession.user_id == user_id
    )

async def prepare_download(session_id: UUID, format: str = "docx") -> str:
    """Generate resume file for download and return relative URL."""
    session = await ResumeOptimizerSession.find_one(ResumeOptimizerSession.id == session_id)
    if not session:
        print(f"Session {session_id} not found in prepare_download")
        return ""
    
    loop = asyncio.get_event_loop()
    filename = f"{session_id}.docx"
    docx_path = await loop.run_in_executor(None, exporter.generate_docx, session.optimized_resume, filename)
    
    if format == "pdf":
        pdf_filename = f"{session_id}.pdf"
        pdf_path = await loop.run_in_executor(None, exporter.generate_pdf, docx_path, pdf_filename)
        # Verify PDF was actually created
        if os.path.exists(pdf_path) and pdf_path.endswith(".pdf"):
            return f"/uploads/resume_optimizer/{pdf_filename}"
        
    return f"/uploads/resume_optimizer/{filename}"

async def prepare_download_v2(session_id: UUID, format: str = "docx") -> dict:
    """Generate resume file and return absolute path for FileResponse."""
    try:
        print(f"prepare_download_v2: session_id={session_id}, format={format}")
        session = await ResumeOptimizerSession.find_one(ResumeOptimizerSession.id == session_id)
        if not session:
            print(f"prepare_download_v2: Session {session_id} not found")
            return None
            
        loop = asyncio.get_event_loop()
        filename = f"{session_id}.docx"
        print(f"prepare_download_v2: generating docx -> {filename}")
        docx_path = await loop.run_in_executor(None, exporter.generate_docx, session.optimized_resume, filename)
        
        if format == "pdf":
            pdf_filename = f"{session_id}.pdf"
            print(f"prepare_download_v2: converting to pdf -> {pdf_filename}")
            # Wrap the synchronous conversion in a thread to prevent hang
            try:
                pdf_path = await loop.run_in_executor(None, exporter.generate_pdf, docx_path, pdf_filename)
                # Verify PDF was actually created
                if os.path.exists(pdf_path) and pdf_path.endswith(".pdf") and pdf_path != docx_path:
                    print(f"prepare_download_v2: pdf success -> {pdf_path}")
                    return {"path": pdf_path, "filename": pdf_filename}
            except Exception as e:
                print(f"prepare_download_v2: PDF creation task failed: {e}")
                
            # Fallback to docx if pdf fails
            print(f"prepare_download_v2: PDF generation failed for {session_id}, providing DOCX instead.")
            return {"path": docx_path, "filename": filename, "fallback": True}
        
        print(f"prepare_download_v2: docx success -> {docx_path}")
        return {"path": docx_path, "filename": filename}
    except Exception as e:
        print(f"Error in prepare_download_v2: {e}")
        import traceback
        traceback.print_exc()
        return None
