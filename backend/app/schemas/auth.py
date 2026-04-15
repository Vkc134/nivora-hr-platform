from __future__ import annotations
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID
from app.models import AppRole

class SignupRequest(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    role: AppRole = AppRole.jobseeker
    company_name: Optional[str] = None # For HR signing up with a new company



class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    role: Optional[AppRole] = None



class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserOut"



class ForgotPasswordRequest(BaseModel):
    email: EmailStr



class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str



class GoogleLoginRequest(BaseModel):
    id_token: str
    role: Optional[AppRole] = AppRole.jobseeker


# Email Verification

class EmailOTPSendRequest(BaseModel):
    email: EmailStr


class EmailOTPVerifyRequest(BaseModel):
    email: EmailStr
    otp: str


class EmailOTPVerifyResponse(BaseModel):
    verified: bool


# User

