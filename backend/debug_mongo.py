import sys
import traceback
try:
    from pymongo import MongoClient
    client = MongoClient("mongodb://localhost:27017")
    db = client.career_platform
    session = db.resume_optimizer_sessions.find_one({}, sort=[('_id', -1)])
    if session:
        if "optimized_resume" in session:
            with open("/tmp/debug_resume.txt", "w") as f:
                f.write(session["optimized_resume"])
            print("Wrote to /tmp/debug_resume.txt")
        else:
            print("Found session but no optimized_resume key")
    else:
        print("No sessions found at all in career_platform.resume_optimizer_sessions")
except Exception as e:
    traceback.print_exc()
