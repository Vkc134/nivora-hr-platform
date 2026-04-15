from datetime import datetime
from typing import Optional, List
from uuid import UUID, uuid4
from beanie import Document, Link, PydanticObjectId
from pydantic import Field, EmailStr
from enum import Enum
import enum

class CMSPage(Document):
    id: UUID = Field(default_factory=uuid4)
    slug: str
    title: str
    content_html: str
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    updated_by: UUID
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "cms_pages"


class CMSAsset(Document):
    id: UUID = Field(default_factory=uuid4)
    type: str # hero_image / banner / blog_image
    image_url: str
    linked_page: Optional[str] = None
    active_flag: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "cms_assets"


