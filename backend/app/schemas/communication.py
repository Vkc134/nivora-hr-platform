from __future__ import annotations
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID
from app.models import AppRole

class MessageCreate(BaseModel):
    receiver_id: UUID
    job_id: Optional[UUID] = None
    message_text: str

class MessageOut(BaseModel):
    id: UUID
    sender_id: UUID
    receiver_id: UUID
    message_text: str
    timestamp: datetime

    class Config:
        from_attributes = True

class ConversationCreate(BaseModel):
    application_id: UUID
    message_text: str

class ConversationMessageCreate(BaseModel):
    message_text: str

class ConversationMessageOut(BaseModel):
    id: UUID
    conversation_id: UUID
    sender_id: UUID
    message_text: str
    read_by: List[UUID] = []
    timestamp: datetime

    class Config:
        from_attributes = True

class ConversationOut(BaseModel):
    id: UUID
    application_id: UUID
    participants: List[UUID] = []
    last_message_at: datetime
    created_at: datetime
    # Metadata for UI
    job_title: Optional[str] = None
    candidate_name: Optional[str] = None
    last_message: Optional[str] = None

    class Config:
        from_attributes = True
