from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from typing import List
from uuid import UUID
from datetime import datetime
from app.models import User, AppRole, Application, InterviewSlot, InterviewFeedback, Job, ApplicationStageHistory, NotificationType
from app.schemas import InterviewSlotCreate, InterviewSlotOut, InterviewFeedbackCreate, InterviewFeedbackOut, RescheduleRequest, RescheduleOut
from app.auth_utils import require_role
from app.notify_utils import broadcast_notification
from app.services.email_service import send_email
from app.services.scheduler import schedule_interview_reminder


router = APIRouter()

@router.post("/slots", response_model=InterviewSlotOut)
async def create_interview_slot(
    slot_in: InterviewSlotCreate,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(require_role(AppRole.hr))
):
    # Verify application exists
    app = await Application.find_one(Application.id == slot_in.application_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    
    # Create slot
    slot = InterviewSlot(
        application_id=slot_in.application_id,
        interviewer_id=current_user.id,
        start_time=slot_in.start_time,
        end_time=slot_in.end_time,
        meeting_link=slot_in.meeting_link,
        feedback_scorecard=slot_in.feedback_scorecard
    )
    await slot.insert()
    
    # Notify Candidate
    candidate = await User.find_one(User.id == app.user_id)
    if candidate:
        job = await Job.find_one(Job.id == app.job_id)
        job_title = job.title if job else "Position"
        
        subject = f"Interview Slots Available: {job_title}"
        body = (
            f"Hello,\n\n"
            f"Great news! Interview slots for {job_title} have been made available.\n\n"
            f"Please log in to your dashboard to select and book your preferred date and time.\n\n"
            f"Note: Slots are available on a first-come, first-served basis."
        )
        
        background_tasks.add_task(
            send_email,
            to_email=candidate.email,
            subject=subject,
            body=body,
            user_id=candidate.id,
            template_name="interview_invitation"
        )
    
    # Update application status to interview
    if app.status != "interview":
        from_stage = app.status
        app.status = "interview"
        app.updated_at = datetime.utcnow()
        await app.save()
        
        # Record stage change
        history = ApplicationStageHistory(
            application_id=app.id,
            from_stage=from_stage,
            to_stage="interview",
            changed_by_user_id=current_user.id,
            changed_by_role="hr",
            reason="Interview protocol initiated by recruiter (slot created)."
        )
        await history.insert()

    return slot

@router.get("/application/{application_id}/slots", response_model=List[InterviewSlotOut])
async def get_application_interview_slots(
    application_id: UUID,
    current_user: User = Depends(require_role(AppRole.student, AppRole.jobseeker, AppRole.hr))
):
    # Students can only see their own slots
    if current_user.role in [AppRole.student, AppRole.jobseeker]:
        app = await Application.find_one(Application.id == application_id, Application.user_id == current_user.id)
        if not app:
             raise HTTPException(status_code=403, detail="Not permitted to view these slots")

    if current_user.role in [AppRole.student, AppRole.jobseeker]:
        slots = await InterviewSlot.find(
            InterviewSlot.application_id == application_id,
            InterviewSlot.status != "cancelled"
        ).to_list()
    else:
        slots = await InterviewSlot.find(InterviewSlot.application_id == application_id).to_list()
    return slots

@router.post("/feedback", response_model=InterviewFeedbackOut)
async def submit_interview_feedback(
    feedback_in: InterviewFeedbackCreate,
    current_user: User = Depends(require_role(AppRole.hr))
):
    # Reviewer creates feedback
    feedback = InterviewFeedback(
        interview_id=feedback_in.interview_id,
        reviewer_user_id=current_user.id,
        rating=feedback_in.rating,
        recommendation=feedback_in.recommendation,
        strengths=feedback_in.strengths,
        concerns=feedback_in.concerns,
        notes=feedback_in.notes
    )
    await feedback.insert()
    
    # Update interview slot status
    slot = await InterviewSlot.find_one(InterviewSlot.id == feedback_in.interview_id)
    if slot:
        slot.status = "completed"
        await slot.save()
        
    return feedback
@router.post("/slots/{slot_id}/book", response_model=InterviewSlotOut)
async def book_interview_slot(
    slot_id: UUID,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(require_role(AppRole.student, AppRole.jobseeker))
):
    slot = await InterviewSlot.find_one(InterviewSlot.id == slot_id)
    if not slot:
        raise HTTPException(status_code=404, detail="Slot not found")
        
    if slot.status != "available":
        raise HTTPException(status_code=400, detail=f"Slot is no longer available (current status: {slot.status})")

        
    # Verify this is the applicant's slot
    app = await Application.find_one(Application.id == slot.application_id, Application.user_id == current_user.id)
    if not app:
         raise HTTPException(status_code=403, detail="Not authorized to book this slot")
         
    # Check if a slot is already scheduled for this application
    existing_scheduled = await InterviewSlot.find_one(
        InterviewSlot.application_id == slot.application_id,
        InterviewSlot.status == "scheduled"
    )
    if existing_scheduled:
        raise HTTPException(status_code=400, detail="You already have an interview scheduled for this application")

    # Book the slot
    slot.status = "scheduled"
    await slot.save()
    
    # Cancel other available slots for this application
    other_slots = await InterviewSlot.find(
        InterviewSlot.application_id == slot.application_id,
        InterviewSlot.status == "available",
        InterviewSlot.id != slot.id
    ).to_list()
    
    for other in other_slots:
        other.status = "cancelled"
        await other.save()
    
    # Send Confirmation Email
    # Note: In a real app, you'd find the HR/Interviewer email too
    job = await Job.find_one(Job.id == app.job_id)
    job_title = job.title if job else "Position"
    
    subject = f"Interview Confirmed: {job_title}"
    body = (
        f"Hello {current_user.email},\n\n"
        f"Your interview for {job_title} has been confirmed.\n\n"
        f"Date: {slot.start_time.strftime('%Y-%m-%d')}\n"
        f"Time: {slot.start_time.strftime('%H:%M')} - {slot.end_time.strftime('%H:%M')}\n"
        f"Meeting Link: {slot.meeting_link or 'To be provided'}\n\n"
        f"We will send you a reminder shortly before the session."
    )
    
    background_tasks.add_task(
        send_email, 
        to_email=current_user.email,
        subject=subject,
        body=body,
        user_id=current_user.id,
        template_name="interview_confirmation"
    )
    
    # Schedule reminder email
    schedule_interview_reminder(current_user.email, job_title, slot.start_time)
    
    return slot

@router.delete("/slots/{slot_id}")
async def cancel_interview_slot(
    slot_id: UUID,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(require_role(AppRole.hr))
):
    slot = await InterviewSlot.find_one(InterviewSlot.id == slot_id)
    if not slot:
        raise HTTPException(status_code=404, detail="Slot not found")
        
    # If it was scheduled, notify the candidate
    if slot.status == "scheduled":
        app = await Application.find_one(Application.id == slot.application_id)
        if app:
            candidate = await User.find_one(User.id == app.user_id)
            if candidate:
                job = await Job.find_one(Job.id == app.job_id)
                job_title = job.title if job else "Position"
                
                subject = f"Interview Cancelled: {job_title}"
                body = (
                    f"Hello,\n\n"
                    f"Your scheduled interview for {job_title} on {slot.start_time.strftime('%Y-%m-%d')} has been cancelled.\n\n"
                    f"Please check your dashboard for alternative slots or reach out to the recruiter for more information."
                )
                
                background_tasks.add_task(
                    send_email,
                    to_email=candidate.email,
                    subject=subject,
                    body=body,
                    user_id=candidate.id,
                    template_name="interview_cancellation"
                )

    await slot.delete()
    return {"detail": "Slot successfully removed"}

@router.patch("/slots/{slot_id}/reschedule", response_model=RescheduleOut)
async def reschedule_interview_slot(
    slot_id: UUID,
    data: RescheduleRequest,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(require_role(AppRole.hr, AppRole.student, AppRole.jobseeker))
):
    """HR or Candidate requests an interview reschedule."""
    slot = await InterviewSlot.find_one(InterviewSlot.id == slot_id)
    if not slot:
        raise HTTPException(status_code=404, detail="Slot not found")

    if slot.status not in ["scheduled", "available"]:
        raise HTTPException(status_code=400, detail="Cannot reschedule this slot")

    if current_user.role == AppRole.hr:
        if slot.interviewer_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not authorized to reschedule this slot")
    else:
        app = await Application.find_one(
            Application.id == slot.application_id,
            Application.user_id == current_user.id
        )
        if not app:
            raise HTTPException(status_code=403, detail="Not authorized to reschedule this slot")

    slot.original_start_time = slot.start_time
    slot.original_end_time = slot.end_time
    slot.reschedule_requested = True
    slot.reschedule_requested_by = current_user.id
    slot.reschedule_reason = data.reason
    slot.reschedule_requested_at = datetime.utcnow()
    slot.start_time = data.new_start_time
    slot.end_time = data.new_end_time
    if data.meeting_link:
        slot.meeting_link = data.meeting_link
    await slot.save()

    app = await Application.find_one(Application.id == slot.application_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    job = await Job.find_one(Job.id == app.job_id)
    job_title = job.title if job else "Position"
    new_time_str = slot.start_time.strftime('%Y-%m-%d %H:%M')

    if current_user.role == AppRole.hr:
        await broadcast_notification(
            user_id=app.user_id,
            title="Interview Rescheduled",
            message=f"Your recruiter rescheduled the interview for {job_title}. New time: {new_time_str}",
            notif_type=NotificationType.transactional,
            action_url="/dashboard/interviews"
        )
    else:
        await broadcast_notification(
            user_id=slot.interviewer_id,
            title="Candidate Reschedule Request",
            message=f"Candidate for {job_title} requested to reschedule. Proposed: {new_time_str}",
            notif_type=NotificationType.transactional,
            action_url="/dashboard/candidates"
        )

    return RescheduleOut(
        slot_id=slot.id,
        reschedule_requested=slot.reschedule_requested,
        reschedule_requested_by=slot.reschedule_requested_by,
        reschedule_reason=slot.reschedule_reason,
        new_start_time=slot.start_time,
        new_end_time=slot.end_time,
        message="Reschedule request processed successfully"
    )


@router.get("/slots/{slot_id}/reschedule-history", response_model=InterviewSlotOut)
async def get_reschedule_history(
    slot_id: UUID,
    current_user: User = Depends(require_role(AppRole.hr, AppRole.student, AppRole.jobseeker))
):
    """Returns slot with all reschedule fields."""
    slot = await InterviewSlot.find_one(InterviewSlot.id == slot_id)
    if not slot:
        raise HTTPException(status_code=404, detail="Slot not found")

    if current_user.role == AppRole.hr:
        if slot.interviewer_id != current_user.id:
            raise HTTPException(status_code=403, detail="Not authorized")
    else:
        app = await Application.find_one(
            Application.id == slot.application_id,
            Application.user_id == current_user.id
        )
        if not app:
            raise HTTPException(status_code=403, detail="Not authorized")

    return slot