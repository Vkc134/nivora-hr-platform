
import asyncio
from uuid import uuid4
from pydantic import ValidationError
from app.schemas import ProfileOut, UserOut
from app.models import AppRole

def test_validation():
    print("Testing ProfileOut validation...")
    try:
        profile_data = {
            "id": uuid4(),
            "full_name": "Test User",
            "headline": "Software Engineer",
            "avatar_url": None,
            "location": "New York",
            "skills": ["Python", "JavaScript"],
            "experience_years": 5,
            "education": "Bachelors",
            "bio": "Test bio",
            "resume_url": "/uploads/resumes/test.pdf",
            "resume_name": "test.pdf",
            "linkedin_url": "https://linkedin.com/in/test",
            "portfolio_url": "https://test.me",
            "mobile": "1234567890",
            "mobile_number": "1234567890",
            # Add other optional fields with defaults
        }
        ProfileOut.model_validate(profile_data)
        print("ProfileOut validation success!")
    except ValidationError as e:
        print(f"ProfileOut validation failed: {e}")

    print("\nTesting UserOut validation...")
    try:
        user_data = {
            "id": uuid4(),
            "email": "test@example.com",
            "role": AppRole.jobseeker,
            "marketing_consent_timestamp": None,
            "profile": profile_data
        }
        UserOut.model_validate(user_data)
        print("UserOut validation success!")
    except ValidationError as e:
        print(f"UserOut validation failed: {e}")

if __name__ == "__main__":
    test_validation()
