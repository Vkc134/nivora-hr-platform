from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Optional
from uuid import UUID
from datetime import datetime
from app.models import User, AppRole, Application, Conversation, ConversationMessage
from app.schemas import ConversationCreate, ConversationMessageCreate, ConversationMessageOut, ConversationOut
from app.auth_utils import require_role

router = APIRouter()
@router.get("/", response_model=List[ConversationOut])
async def list_conversations(
    current_user: User = Depends(require_role(AppRole.student, AppRole.jobseeker, AppRole.hr))
):
    try:
        converations_raw = await Conversation.find({"participants": current_user.id}).sort("-last_message_at").to_list()
        
        from app.models import Job, Profile
        result = []
        for conv in converations_raw:
            app = await Application.find_one(Application.id == conv.application_id)
            job = await Job.find_one(Job.id == app.job_id) if app else None
            applicant_profile = await Profile.find_one(Profile.user_id == app.user_id) if app else None
            last_msg = await ConversationMessage.find(ConversationMessage.conversation_id == conv.id).sort("-timestamp").first_or_none()
            
            conv_out = ConversationOut.model_validate(conv)
            conv_out.job_title = job.title if job else "Unknown Role"
            conv_out.candidate_name = applicant_profile.full_name if applicant_profile else "Unknown Candidate"
            conv_out.last_message = last_msg.message_text if last_msg else None
            result.append(conv_out)
            
        return result
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/", response_model=ConversationOut)
async def initialize_conversation(
    conv_in: ConversationCreate,
    current_user: User = Depends(require_role(AppRole.student, AppRole.jobseeker, AppRole.hr))
):
    try:
        from app.models import Job, Profile
        # Check if conversation already exists for this application
        existing_conv = await Conversation.find_one(Conversation.application_id == conv_in.application_id)
        
        # Get application to find participants
        app = await Application.find_one(Application.id == conv_in.application_id)
        if not app:
            raise HTTPException(status_code=404, detail="Application not found")

        if existing_conv:
            # Check if user is participant. If not, add them (might be a different HR)
            if current_user.id not in existing_conv.participants:
                existing_conv.participants.append(current_user.id)
                await existing_conv.save()
            
            job = await Job.find_one(Job.id == app.job_id)
            applicant_profile = await Profile.find_one(Profile.user_id == app.user_id)
            last_msg = await ConversationMessage.find(ConversationMessage.conversation_id == existing_conv.id).sort("-timestamp").first_or_none()
            
            conv_out = ConversationOut.model_validate(existing_conv)
            conv_out.job_title = job.title if job else "Unknown Role"
            conv_out.candidate_name = applicant_profile.full_name if applicant_profile else "Unknown Candidate"
            conv_out.last_message = last_msg.message_text if last_msg else None
            return conv_out

        # Participants: Candidate + HR (requested_by_hr_id or the job creator)
        participants = [app.user_id]
        
        # We need to find the HR for this job
        job = await Job.find_one(Job.id == app.job_id)
        if job and job.created_by not in participants:
             participants.append(job.created_by)
             
        if current_user.id not in participants:
            participants.append(current_user.id)

        conv = Conversation(
            application_id=conv_in.application_id,
            participants=participants
        )
        await conv.insert()
        
        # Send the initial message
        msg = ConversationMessage(
            conversation_id=conv.id,
            sender_id=current_user.id,
            message_text=conv_in.message_text
        )
        await msg.insert()
        
        # Update last_message_at
        conv.last_message_at = datetime.utcnow()
        await conv.save()
        
        # Return with metadata
        applicant_profile = await Profile.find_one(Profile.user_id == app.user_id)
        
        conv_out = ConversationOut.model_validate(conv)
        conv_out.job_title = job.title if job else "Unknown Role"
        conv_out.candidate_name = applicant_profile.full_name if applicant_profile else "Unknown Candidate"
        conv_out.last_message = conv_in.message_text
        
        return conv_out
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{conversation_id}/messages", response_model=List[ConversationMessageOut])
async def get_conversation_messages(
    conversation_id: UUID,
    current_user: User = Depends(require_role(AppRole.student, AppRole.jobseeker, AppRole.hr))
):
    conv = await Conversation.find_one(Conversation.id == conversation_id)
    if not conv or current_user.id not in conv.participants:
        raise HTTPException(status_code=403, detail="Not permitted to view this conversation")
        
    messages = await ConversationMessage.find(ConversationMessage.conversation_id == conversation_id).sort("timestamp").to_list()
    return messages

@router.post("/{conversation_id}/messages", response_model=ConversationMessageOut)
async def send_conversation_message(
    conversation_id: UUID,
    msg_in: ConversationMessageCreate,
    current_user: User = Depends(require_role(AppRole.student, AppRole.jobseeker, AppRole.hr))
):
    conv = await Conversation.find_one(Conversation.id == conversation_id)
    if not conv or current_user.id not in conv.participants:
        raise HTTPException(status_code=403, detail="Not permitted to message in this conversation")
        
    msg = ConversationMessage(
        conversation_id=conversation_id,
        sender_id=current_user.id,
        message_text=msg_in.message_text
    )
    await msg.insert()
    
    # Update last_message_at
    conv.last_message_at = datetime.utcnow()
    await conv.save()
    
    return msg

@router.get("/application/{application_id}", response_model=Optional[ConversationOut])
async def get_conversation_by_application(
    application_id: UUID,
    current_user: User = Depends(require_role(AppRole.student, AppRole.jobseeker, AppRole.hr))
):
    try:
        conv = await Conversation.find_one(Conversation.application_id == application_id)
        if not conv:
            return None
            
        from app.models import Job, Profile
        app = await Application.find_one(Application.id == conv.application_id)
        if not app:
             return None

        # Check access and recover participants if needed
        job = await Job.find_one(Job.id == app.job_id)
        is_applicant = app.user_id == current_user.id
        is_hr = job and job.created_by == current_user.id
        
        if current_user.id not in conv.participants:
            if is_applicant or is_hr or current_user.role == AppRole.admin:
                conv.participants.append(current_user.id)
                await conv.save()
            else:
                return None # Truly unauthorized
        applicant_profile = await Profile.find_one(Profile.user_id == app.user_id) if app else None
        last_msg = await ConversationMessage.find(ConversationMessage.conversation_id == conv.id).sort("-timestamp").first_or_none()
        
        conv_out = ConversationOut.model_validate(conv)
        conv_out.job_title = job.title if job else "Unknown Role"
        conv_out.candidate_name = applicant_profile.full_name if applicant_profile else "Unknown Candidate"
        conv_out.last_message = last_msg.message_text if last_msg else None
        
        return conv_out
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
