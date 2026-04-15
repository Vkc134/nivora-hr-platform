from __future__ import annotations
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID
from app.models import AppRole

class CMSPageCreate(BaseModel):
    slug: str
    title: str
    content_html: str = ""
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None


class CMSPageUpdate(BaseModel):
    title: Optional[str] = None
    content_html: Optional[str] = None
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None


class CMSPageOut(BaseModel):
    id: UUID
    slug: str
    title: str
    content_html: str
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    updated_by: UUID
    updated_at: datetime

    class Config:
        from_attributes = True


class CMSAssetCreate(BaseModel):
    type: str
    image_url: str
    linked_page: Optional[str] = None
    active_flag: bool = True


class CMSAssetOut(BaseModel):
    id: UUID
    type: str
    image_url: str
    linked_page: Optional[str] = None
    active_flag: bool
    created_at: datetime

    class Config:
        from_attributes = True


# Security Schemas

