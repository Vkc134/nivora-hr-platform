from uuid import uuid4
from datetime import datetime
from app.schemas import JobOut

data = {
    "id": uuid4(),
    "company_id": None,
    "company": None,
    "created_by": None,
    "title": "Test Scraped Job",
    "department": "Engineering",
    "location": "Remote",
    "type": "Full-time",
    "experience_min": 0,
    "experience_max": 5,
    "skills": ["Python"],
    "description": "Scraped job description",
    "status": "active",
    "is_active": True,
    "company_name": "Google",
    "external_apply_url": "http://example.com",
    "source_type": "external",
    "source_name": "google_careers",
    "is_template": False,
    "created_at": datetime.utcnow(),
    "deadline": None
}

try:
    job_out = JobOut(**data)
    print("JobOut validation successful!")
except Exception as e:
    print(f"JobOut validation failed: {e}")
