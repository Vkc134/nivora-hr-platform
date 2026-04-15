from datetime import datetime
from typing import Optional, List
from uuid import UUID, uuid4
from beanie import Document, Link, PydanticObjectId
from pydantic import Field, EmailStr
from enum import Enum
import enum

class AppRole(str, enum.Enum):
    student = "student"
    jobseeker = "jobseeker"
    hr = "hr"
    staff = "staff"
    admin = "admin"



