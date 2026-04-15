import os
from fastapi import APIRouter, HTTPException, status, Request, Response, Depends
from app.models import User, Profile, StudentProfile, JobSeekerProfile, HRProfile, LoginAttempt, AppRole, CandidateProfile
from app.schemas import SignupRequest, LoginRequest, TokenResponse, UserOut, ProfileOut, ForgotPasswordRequest, ResetPasswordRequest, GoogleLoginRequest
from app.auth_utils import hash_password, verify_password, create_access_token, rate_limit_auth, ACCESS_TOKEN_EXPIRE_MINUTES
from datetime import datetime

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:8080")

router = APIRouter()

@router.post("/signup", response_model=TokenResponse, dependencies=[Depends(rate_limit_auth)])
async def signup(req: SignupRequest, response: Response):
    import traceback
    try:
        # Check if user exists
        existing = await User.find_one(User.email == req.email)
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")

        # Check if email is verified
        from app.models import VerifiedEmail
        verified = await VerifiedEmail.find_one(
            VerifiedEmail.email == req.email,
            VerifiedEmail.expires_at > datetime.utcnow()
        )
        if not verified:
            raise HTTPException(status_code=400, detail="Email must be verified before registration")
        
        # Cleanup verification
        await verified.delete()

        # Create User
        user = User(
            email=req.email,
            hashed_password=hash_password(req.password),
            role=req.role,
            is_approved=False if req.role == AppRole.hr else True,
            email_verified=True
        )
        await user.insert()

        # Create specialized profile based on role
        # from app.models import StudentProfile, JobSeekerProfile, HRProfile, AppRole # AppRole is already imported at the top
        
        profile_data = {"user_id": user.id, "full_name": req.full_name}
        profile = None
        
        if user.role == AppRole.student:
            profile = StudentProfile(**profile_data)
        elif user.role == AppRole.jobseeker:
            profile = JobSeekerProfile(**profile_data)
        elif user.role == AppRole.hr:
            profile = HRProfile(**profile_data)
            
        if profile:
            await profile.insert()

        # Create Company if HR + company_name provided
        if user.role == AppRole.hr and req.company_name:
            from app.models import Company, OrganizationUser
            company = Company(name=req.company_name, created_by=user.id)
            await company.insert()
            
            user.company_id = company.id
            await user.save()
            
            # Update HR Profile with company_id
            if isinstance(profile, HRProfile):
                profile.company_id = company.id
                await profile.save()
            
            org_user = OrganizationUser(
                organization_id=company.id,
                company_id=company.id,
                user_id=user.id,
                role="manager",
                company_role="manager",
                status="active"
            )
            await org_user.insert()

        # Create CandidateProfile if student/jobseeker
        if user.role in [AppRole.student, AppRole.jobseeker]:
            cp = CandidateProfile(user_id=user.id)
            await cp.insert()

        # Create Token
        token = create_access_token(data={"sub": str(user.id)})
        
        # Add HttpOnly cookie for extra security (transition strategy)
        response.set_cookie(
            key="auth_token",
            value=token,
            httponly=True,
            secure=False, # Set to True if using HTTPS
            samesite="lax",
            max_age=ACCESS_TOKEN_EXPIRE_MINUTES * 60
        )
        
        # HR Approval Check (Safety Extension)
        if user.role == AppRole.hr and not user.is_approved:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Your HR account has been created and is pending admin approval."
            )

        user_out = UserOut.model_validate(user)
        user_out.profile = ProfileOut.model_validate(profile) if profile else None
        
        return TokenResponse(
            access_token=token,
            user=user_out,
        )
    except Exception as e:
        print("Error in signup:")
        traceback.print_exc()
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/login", response_model=TokenResponse, dependencies=[Depends(rate_limit_auth)])
async def login(req: LoginRequest, request: Request, response: Response):
    user = await User.find_one(User.email == req.email)
    success = False
    user_id = None
    role_error_msg = None
    if user and verify_password(req.password, user.hashed_password):
        if user.role == AppRole.admin or not req.role or user.role == req.role:
            success = True
            user_id = user.id
        else:
            # They got the password right, but selected the wrong portal
            role_error_msg = f"Account registered as {user.role.value}. Please log in through the {user.role.value} portal."

    # Log the attempt
    attempt = LoginAttempt(
        email=req.email,
        ip_address=request.client.host,
        success_flag=success,
        user_id=user_id,
        timestamp=datetime.utcnow()
    )
    await attempt.insert()

    if role_error_msg:
        raise HTTPException(status_code=403, detail=role_error_msg)
    if not success:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    # HR Approval Check
    if user.role == AppRole.hr and not user.is_approved:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your HR account is pending admin approval."
        )

    profile = await Profile.find_one(Profile.user_id == user.id)

    token = create_access_token(data={"sub": str(user.id)})

    # Add HttpOnly cookie for extra security (transition strategy)
    response.set_cookie(
        key="auth_token",
        value=token,
        httponly=True,
        secure=False, # Set to True if using HTTPS
        samesite="lax",
        max_age=ACCESS_TOKEN_EXPIRE_MINUTES * 60
    )

    user_out = UserOut.model_validate(user)
    user_out.profile = ProfileOut.model_validate(profile) if profile else None

    return TokenResponse(
        access_token=token,
        user=user_out,
    )


@router.post("/forgot-password")
async def forgot_password(req: ForgotPasswordRequest):
    import uuid
    from datetime import timedelta
    from app.services.email_service import send_email

    user = await User.find_one(User.email == req.email)
    if not user:
        # Don't reveal if user exists for security
        return {"message": "If this email is registered, you will receive a reset link."}

    # Generate token
    token = str(uuid.uuid4())
    user.reset_token = token
    user.reset_token_expires = datetime.utcnow() + timedelta(hours=1)
    await user.save()

    # Send email (using the correct frontend port)
    reset_url = f"{FRONTEND_URL}/reset-password?token={token}"
    email_body = f"Click the link to reset your password: {reset_url}\nThis link expires in 1 hour."
    
    await send_email(
        to_email=user.email,
        subject="Password Reset Request",
        body=email_body,
        user_id=user.id,
        template_name="password_reset"
    )

    return {"message": "Reset link sent to your email."}


@router.post("/reset-password")
async def reset_password(req: ResetPasswordRequest):
    user = await User.find_one(User.reset_token == req.token)
    
    if not user or not user.reset_token_expires or user.reset_token_expires < datetime.utcnow():
        raise HTTPException(status_code=400, detail="Invalid or expired reset token")

    # Update password
    user.hashed_password = hash_password(req.new_password)
    user.reset_token = None
    user.reset_token_expires = None
    await user.save()

    return {"message": "Password updated successfully."}


@router.post("/google-login", response_model=TokenResponse, dependencies=[Depends(rate_limit_auth)])
async def google_login(req: GoogleLoginRequest, response: Response):
    import requests
    
    # Real Google Token Verification (using access_token from frontend)
    try:
        # We use the access_token to get user info from Google
        google_res = requests.get(
            "https://www.googleapis.com/oauth2/v3/userinfo",
            headers={"Authorization": f"Bearer {req.id_token}"}
        )
        if not google_res.ok:
            raise HTTPException(status_code=400, detail="Invalid Google token")
        
        google_data = google_res.json()
        email = google_data.get("email")
        full_name = google_data.get("name", "Google User")
        google_id = google_data.get("sub")
        
        if not email:
            raise HTTPException(status_code=400, detail="Email not provided by Google")
            
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Google authentication failed: {str(e)}")
    
    user = await User.find_one(User.email == email)
    
    if not user:
        # Create new user via Google
        user = User(
            email=email,
            hashed_password=None, # No local password
            role=req.role,
            google_id=google_id,
            is_approved=False if req.role == AppRole.hr else True
        )
        await user.insert()
        
        profile = Profile(
            user_id=user.id,
            full_name=full_name,
            email=email
        )
        await profile.insert()

        # Create CandidateProfile if student/jobseeker
        if user.role in [AppRole.student, AppRole.jobseeker]:
            cp = CandidateProfile(user_id=user.id)
            await cp.insert()
    else:
        # Update google_id if not set
        if not user.google_id:
            user.google_id = google_id
            await user.save()
        
        # Get existing profile
        profile = await Profile.find_one(Profile.user_id == user.id)

    # HR Approval Check (Safety Extension)
    if user.role == AppRole.hr and not user.is_approved:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your HR account is pending admin approval."
        )

    token = create_access_token(data={"sub": str(user.id)})

    # Add HttpOnly cookie for extra security (transition strategy)
    response.set_cookie(
        key="auth_token",
        value=token,
        httponly=True,
        secure=False, # Set to True if using HTTPS
        samesite="lax",
        max_age=ACCESS_TOKEN_EXPIRE_MINUTES * 60
    )
    
    user_out = UserOut.model_validate(user)
    user_out.profile = ProfileOut.model_validate(profile) if profile else None
    
    return TokenResponse(
        access_token=token,
        user=user_out,
    )
