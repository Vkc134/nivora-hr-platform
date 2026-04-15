from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from typing import List, Optional
from uuid import UUID
from datetime import datetime
from app.models import User, AppRole, Application, OfferLetter, ApplicationStageHistory, Job
from app.schemas import OfferLetterCreate, OfferLetterResponse, OfferLetterOut
from app.auth_utils import require_role
from app.services.email_service import send_email

router = APIRouter()

@router.post("/", response_model=OfferLetterOut)
async def create_offer_letter(
    offer_in: OfferLetterCreate,
    current_user: User = Depends(require_role(AppRole.hr))
):
    # Verify application exists
    app = await Application.find_one(Application.id == offer_in.application_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    
    # Check if offer already exists for this application
    existing_offer = await OfferLetter.find_one(
        OfferLetter.application_id == offer_in.application_id,
        OfferLetter.status == "pending"
    )
    if existing_offer:
        raise HTTPException(status_code=400, detail="A pending offer already exists for this application")

    offer = OfferLetter(
        application_id=offer_in.application_id,
        candidate_id=offer_in.candidate_id,
        hr_id=current_user.id,
        salary=offer_in.salary,
        currency=offer_in.currency,
        start_date=offer_in.start_date,
        expiry_date=offer_in.expiry_date,
        terms=offer_in.terms
    )
    await offer.insert()
    
    # Optionally update application status
    from_stage = app.status
    app.status = "offer" # Corrected from "offered" to match stageConfig
    await app.save()

    # Log Stage History
    history = ApplicationStageHistory(
        application_id=app.id,
        from_stage=from_stage,
        to_stage="offer",
        changed_by_user_id=current_user.id,
        changed_by_role="hr",
        reason="Economic protocol initiated by recruiter."
    )
    await history.insert()
    
    return offer

@router.get("/application/{application_id}", response_model=Optional[OfferLetterOut])
async def get_offer_for_application(
    application_id: UUID,
    current_user: User = Depends(require_role(AppRole.student, AppRole.jobseeker, AppRole.hr))
):
    offer = await OfferLetter.find_one(OfferLetter.application_id == application_id)
    if not offer:
        return None
        
    # Security check for candidates
    if current_user.role in [AppRole.student, AppRole.jobseeker]:
        if offer.candidate_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not permitted to view this offer")
            
    return offer

@router.post("/{offer_id}/respond", response_model=OfferLetterOut)
async def respond_to_offer(
    offer_id: UUID,
    response_in: OfferLetterResponse,
    current_user: User = Depends(require_role(AppRole.student, AppRole.jobseeker))
):
    offer = await OfferLetter.find_one(OfferLetter.id == offer_id)
    if not offer:
        raise HTTPException(status_code=404, detail="Offer not found")
        
    if offer.candidate_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not permitted to respond to this offer")
        
    if offer.status != "pending":
        raise HTTPException(status_code=400, detail=f"Offer is already {offer.status}")

    offer.status = response_in.status
    offer.response_notes = response_in.response_notes
    offer.responded_at = datetime.utcnow()
    await offer.save()
    
    # Update application status based on response
    app = await Application.find_one(Application.id == offer.application_id)
    if app:
        from_stage = app.status
        if response_in.status == "accepted":
            app.status = "hired"
        else:
            app.status = "rejected" # Or stay at "offer" but marked as declined
        await app.save()
        
        # Log Stage History
        history = ApplicationStageHistory(
            application_id=app.id,
            from_stage=from_stage,
            to_stage=app.status,
            changed_by_user_id=current_user.id,
            changed_by_role=current_user.role,
            reason=f"Candidate {response_in.status} the economic offer.",
            notes=response_in.response_notes
        )
        await history.insert()
        
    return offer

@router.delete("/{offer_id}")
async def revoke_offer_letter(
    offer_id: UUID,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(require_role(AppRole.hr, AppRole.admin))
):
    offer = await OfferLetter.find_one(OfferLetter.id == offer_id)
    if not offer:
        raise HTTPException(status_code=404, detail="Offer not found")
        
    # Revert application status
    app = await Application.find_one(Application.id == offer.application_id)
    if app and app.status == "offer":
        from_stage = app.status
        app.status = "interview" # Revert to previous stage
        await app.save()

        # Log Stage History
        history = ApplicationStageHistory(
            application_id=app.id,
            from_stage=from_stage,
            to_stage="interview",
            changed_by_user_id=current_user.id,
            changed_by_role=current_user.role,
            reason="Offer protocol revoked by recruiter. Resetting to interview stage."
        )
        await history.insert()
        
        # Notify candidate
        candidate = await User.find_one(User.id == app.user_id)
        if candidate:
            job = await Job.find_one(Job.id == app.job_id)
            job_title = job.title if job else "Position"
            
            subject = f"Update on Your Offer: {job_title}"
            body = (
                f"Hello,\n\n"
                f"We are writing to inform you that the offer for the {job_title} position has unfortunately been revoked.\n\n"
                f"Your application status has been reverted to the interview stage. "
                f"Please reach out to your recruiter for further details or clarification."
            )
            
            background_tasks.add_task(
                send_email,
                to_email=candidate.email,
                subject=subject,
                body=body,
                user_id=candidate.id,
                template_name="offer_revocation"
            )
        
    await offer.delete()
    return {"detail": "Offer letter revoked"}
