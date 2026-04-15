import sys
from pymongo import MongoClient
try:
    client = MongoClient("mongodb://localhost:27017")
    db = client.career_platform
    session = db.resume_optimizer_sessions.find_one(sort=[('_id', -1)])
    if session and "optimized_resume" in session:
        print("--- START RESUME ---")
        print(session["optimized_resume"])
        print("--- END RESUME ---")
    else:
        print("No session or optimized_resume found.")
except Exception as e:
    print(e)
