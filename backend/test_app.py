import asyncio
import httpx
from uuid import UUID

async def trigger_error():
    pass

import sys
sys.path.append('.')

from fastapi.testclient import TestClient
from app.main import app
from app.auth_utils import get_current_user
from app.models import User
import uuid
import datetime

async def mock_get_current_user():
    user = User(
        id=uuid.UUID("f8ad6e4a-4318-4df6-ac57-0396f6ce6cb6"),
        email="test@example.com",
        full_name="Test User",
        role="student",
        hashed_password="asd",
        created_at=datetime.datetime.utcnow()
    )
    return user

app.dependency_overrides[get_current_user] = mock_get_current_user

client = TestClient(app)

print("Starting tests...")
res = client.post(
    "/api/resume-optimize/apply-edit",
    json={
        "session_id": "217d083d-da79-40e4-92b7-13ad928374c7",
        "edit_type": "manual_edit",
        "new_text": "Updated text",
        "change_summary": "Summary"
    }
)
print("apply_edit status:", res.status_code)
if res.status_code == 500:
    print(res.text)

res = client.get("/api/resume-optimize/217d083d-da79-40e4-92b7-13ad928374c7/download?format=pdf")
print("download status:", res.status_code)
if res.status_code == 500:
    print(res.text)
