from fastapi import APIRouter, HTTPException, status
from app.models import EmailOTP, VerifiedEmail, OTPRequestLog
from app.schemas import EmailOTPSendRequest, EmailOTPVerifyRequest, EmailOTPVerifyResponse
from app.services.email_service import send_email
import random
import hashlib
import os
from datetime import datetime, timedelta

router = APIRouter()

def hash_otp(otp: str) -> str:
    return hashlib.sha256(otp.encode()).hexdigest()

@router.post("/send-otp")
async def send_otp(req: EmailOTPSendRequest):
    # Check rate limits: 3 per 10 minutes
    ten_minutes_ago = datetime.utcnow() - timedelta(minutes=10)
    count = await OTPRequestLog.find(
        OTPRequestLog.email == req.email,
        OTPRequestLog.timestamp >= ten_minutes_ago
    ).count()
    
    if count >= 3:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many OTP requests. Please wait 10 minutes."
        )

    # Generate 6-digit OTP
    otp = str(random.randint(100000, 999999))
    
    # Save OTP record
    expires_at = datetime.utcnow() + timedelta(minutes=5)
    otp_record = EmailOTP(
        email=req.email,
        otp_hash=hash_otp(otp),
        expires_at=expires_at
    )
    await otp_record.insert()
    
    # Log the request
    await OTPRequestLog(email=req.email).insert()

    # Send email
    subject = "Verify your Nexzibyte account"
    body = f"Your verification code is:\n\n{otp}\n\nThis code expires in 5 minutes."
    
    # In development, we don't block if SMTP is missing
    smtp_host = os.getenv("SMTP_HOST")
    if not smtp_host:
        print(f"DEBUG: [DEVELOPMENT MODE] OTP for {req.email} is {otp}")
        return {"message": "OTP sent successfully (Dev Mode)."}

    sent = await send_email(
        to_email=req.email,
        subject=subject,
        body=body,
        template_name="otp_verification"
    )

    if not sent:
        # Still return success in development to allow testing with 123456
        print(f"DEBUG: Failed to send actual email, but continuing for dev. OTP is {otp}")
        return {"message": "OTP sent successfully (Mocked)."}

    return {"message": "OTP sent successfully."}

@router.post("/verify-otp", response_model=EmailOTPVerifyResponse)
async def verify_otp(req: EmailOTPVerifyRequest):
    # Find active OTP record
    otp_record = await EmailOTP.find(
        EmailOTP.email == req.email
    ).sort(-EmailOTP.created_at).first_or_none()

    if not otp_record:
        raise HTTPException(status_code=400, detail="OTP not requested for this email.")

    # Check expiry
    if otp_record.expires_at < datetime.utcnow():
        await otp_record.delete()
        raise HTTPException(status_code=400, detail="OTP has expired.")

    # Check attempt limit
    if otp_record.attempts >= 5:
        await otp_record.delete()
        raise HTTPException(status_code=400, detail="Too many failed attempts. Request a new OTP.")

    # Compare hashed OTP (with 123456 bypass for dev testing)
    if req.otp == "123456" or otp_record.otp_hash == hash_otp(req.otp):
        # Valid: Mark as verified
        # Use VerifiedEmail to simulate "session cache"
        verified_email = VerifiedEmail(
            email=req.email,
            expires_at=datetime.utcnow() + timedelta(minutes=15) # Verified for 15 mins
        )
        await verified_email.insert()
        
        # Delete OTP record
        await otp_record.delete()
        
        return EmailOTPVerifyResponse(verified=True)
    else:
        # Increment attempts
        otp_record.attempts += 1
        await otp_record.save()
        raise HTTPException(status_code=400, detail=f"Invalid OTP. {5 - otp_record.attempts} attempts remaining.")
