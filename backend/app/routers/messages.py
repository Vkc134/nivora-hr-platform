from fastapi import APIRouter, Depends, HTTPException
from app.models import User, DirectMessage
from app.schemas import MessageOut, MessageCreate
from app.auth_utils import get_current_user
from uuid import UUID
from typing import List

router = APIRouter()

@router.get("", response_model=List[MessageOut])
async def list_my_messages(user: User = Depends(get_current_user)):
    return await DirectMessage.find(
        (DirectMessage.sender_id == user.id) | (DirectMessage.receiver_id == user.id)
    ).sort(-DirectMessage.timestamp).to_list()

@router.post("", response_model=MessageOut)
async def send_message(
    data: MessageCreate,
    user: User = Depends(get_current_user)
):
    msg = DirectMessage(**data.model_dump(), sender_id=user.id)
    await msg.insert()
    return msg

@router.put("/{message_id}/read")
async def mark_as_read(
    message_id: UUID,
    user: User = Depends(get_current_user)
):
    msg = await DirectMessage.find_one(DirectMessage.id == message_id)
    if not msg or msg.receiver_id != user.id:
        raise HTTPException(status_code=404, detail="Message not found")
        
    msg.read_flag = True
    await msg.save()
    return {"status": "ok"}
