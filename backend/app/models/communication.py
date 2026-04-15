from datetime import datetime
from typing import Optional, List
from uuid import UUID, uuid4
from beanie import Document, Link, PydanticObjectId
from pydantic import Field, EmailStr
from enum import Enum
import enum

class DirectMessage(Document):
    id: UUID = Field(default_factory=uuid4)
    sender_id: UUID
    receiver_id: UUID
    job_id: Optional[UUID] = None
    message_text: str
    read_flag: bool = False
    timestamp: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "direct_messages"


class EmailLog(Document):
    id: UUID = Field(default_factory=uuid4)
    user_id: UUID
    template_name: str
    sent_status: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "email_logs"


class EmailOTP(Document):
    email: EmailStr
    otp_hash: str
    expires_at: datetime
    attempts: int = 0
    is_verified: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "email_otps"


class VerifiedEmail(Document):
    email: EmailStr
    expires_at: datetime
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "verified_emails"


class OTPRequestLog(Document):
    email: EmailStr
    timestamp: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "otp_request_logs"


class Conversation(Document):
    id: UUID = Field(default_factory=uuid4)
    application_id: UUID # Each conversation is tied to an application
    participants: List[UUID] = []
    last_message_at: datetime = Field(default_factory=datetime.utcnow)
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "conversations"


class ConversationMessage(Document):
    id: UUID = Field(default_factory=uuid4)
    conversation_id: UUID
    sender_id: UUID
    message_text: str
    read_by: List[UUID] = []
    timestamp: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "conversation_messages"

