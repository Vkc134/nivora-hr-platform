import sys
try:
    from pymongo import MongoClient
    client = MongoClient("mongodb://localhost:27017")
    db = client.career_platform
    sessions = db.resume_optimizer_sessions.find().sort([('_id', -1)]).limit(5)
    for idx, session in enumerate(sessions):
        print(f"--- SESSION {idx+1} ---")
        resume_text = session.get("optimized_resume", "")
        print(resume_text[:200] + ("..." if len(resume_text) > 200 else ""))
except Exception as e:
    print(e)
