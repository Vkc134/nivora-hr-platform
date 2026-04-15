from pymongo import MongoClient
import json

client = MongoClient("mongodb://localhost:27017")
db = client.career_compass
session = db.resume_optimizer_sessions.find_one(sort=[("created_at", -1)])
if session:
    print(session.get("optimized_resume", "NO OPTIMIZED RESUME FIELD"))
else:
    print("No session found.")
