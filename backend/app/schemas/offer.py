from __future__ import annotations
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from uuid import UUID

class OfferLetterCreate(BaseModel):
    application_id: UUID
    candidate_id: UUID
    salary: str
    currency: str = "INR"
    start_date: datetime
    expiry_date: datetime
    terms: str

class OfferLetterResponse(BaseModel):
    status: str # accepted, declined
    response_notes: Optional[str] = None

class OfferLetterOut(BaseModel):
    id: UUID
    application_id: UUID
    candidate_id: UUID
    hr_id: UUID
    salary: str
    currency: str
    start_date: datetime
    expiry_date: datetime
    terms: str
    status: str
    response_notes: Optional[str] = None
    responded_at: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True
