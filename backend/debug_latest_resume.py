import sys
import os
try:
    from pymongo import MongoClient
    client = MongoClient("mongodb://localhost:27017")
    db = client.career_platform
    session = db.resume_optimizer_sessions.find_one({}, sort=[('created_at', -1)])
    if session:
        if "optimized_resume" in session:
            with open("/tmp/latest_resume.txt", "w") as f:
                f.write(session["optimized_resume"])
            print("Wrote to /tmp/latest_resume.txt")
        else:
            print("Found session but no optimized_resume key")
    else:
        print("No sessions found at all in career_platform.resume_optimizer_sessions")
except Exception as e:
    import traceback
    traceback.print_exc()
