from pydantic import BaseModel

from typing import Optional

class GenerateTemplateRequest(BaseModel):
    session_id: str
    template: str
    full_name_override: Optional[str] = None

class GenerateTemplateResponse(BaseModel):
    download_url: str

class SaveTemplateRequest(BaseModel):
    session_id: str
    template: str
    full_name_override: Optional[str] = None

class SaveTemplateResponse(BaseModel):
    message: str
    resume_url: str

class PreviewTemplateResponse(BaseModel):
    name: str
    title: str
    phone: str
    email: str
    linkedin: str
    location: str
    summary: str
    skills: str
    experience: str
    education: str
    certifications: str
