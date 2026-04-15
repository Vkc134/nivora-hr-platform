import asyncio
import httpx
from uuid import UUID

async def trigger_error():
    # Let's see what happens on the backend when we hit the missing endpoint
    # First we need a valid token to bypass auth or we can just bypass it by testing the service functions directly.
    pass

import sys
sys.path.append('.')
from app.resume_optimizer import service
from app.models import User

async def run_direct():
    from motor.motor_asyncio import AsyncIOMotorClient
    from beanie import init_beanie
    import os
    from app.resume_optimizer.models import ResumeOptimizerSession
    
    client = AsyncIOMotorClient("mongodb://localhost:27017")
    await init_beanie(database=client.career_platform, document_models=[ResumeOptimizerSession])
    
    session_id_str = "217d083d-da79-40e4-92b7-13ad928374c7"
    session_id = UUID(session_id_str)
    
    # Just try getting it
    session = await ResumeOptimizerSession.find_one(ResumeOptimizerSession.id == session_id)
    if not session:
        print("Session not found!")
        return
    
    print(f"Session found. User id: {session.user_id}")
    
    # simulate apply_edit
    class DummyUser:
        id = session.user_id
        
    try:
        new_text = "Test text"
        print("Applying edit...")
        res = await service.apply_edit(session_id, DummyUser(), new_text, "Test summary")
        print("Success:", res is not None)
    except Exception as e:
        print("Error during apply_edit:")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(run_direct())
