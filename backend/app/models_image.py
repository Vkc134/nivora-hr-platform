from datetime import datetime
from typing import Optional
from uuid import UUID, uuid4
from beanie import Document
from pydantic import Field

class ImageUploadLog(Document):
    id: UUID = Field(default_factory=uuid4)
    uploaded_by: UUID
    total_detected: int
    success_count: int
    failed_count: int
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "image_upload_logs"
