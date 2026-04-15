from datetime import datetime
from typing import Optional, List
from uuid import UUID, uuid4
from beanie import Document
from pydantic import Field

class OfferLetter(Document):
    id: UUID = Field(default_factory=uuid4)
    application_id: UUID
    candidate_id: UUID
    hr_id: UUID
    salary: str
    currency: str = "INR"
    start_date: datetime
    expiry_date: datetime
    terms: str
    status: str = "pending" # pending, accepted, declined, expired
    response_notes: Optional[str] = None
    responded_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "offer_letters"
