from typing import Optional
from uuid import UUID
from .base_profile import BaseProfile

class HRProfile(BaseProfile):
    company_id: Optional[UUID] = None
    department: Optional[str] = None
    job_role: Optional[str] = None
    is_primary_contact: bool = False
    verified_hr: bool = False

    class Settings:
        name = "hr_profiles"
