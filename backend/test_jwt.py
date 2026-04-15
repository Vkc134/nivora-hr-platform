import asyncio
import os
from datetime import datetime, timedelta
from jose import jwt
import httpx
import json

SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key-change-this")
ALGORITHM = os.getenv("ALGORITHM", "HS256")

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=1440)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def main():
    token = create_access_token({"sub": "f8ad6e4a-4318-4df6-ac57-0396f6ce6cb6", "role": "student"})
    headers = {"Authorization": f"Bearer {token}"}
    
    async with httpx.AsyncClient() as client:
        # Check download endpoint
        try:
            print("Checking download DOCX...")
            res = await client.get("http://localhost:8000/api/resume-optimize/217d083d-da79-40e4-92b7-13ad928374c7/download?format=docx", headers=headers)
            print("Download DOCX Status:", res.status_code)
            with open("error_output_docx.json", "w") as f:
                f.write(res.text[:1000]) # save first 1000 chars, it might be binary
            
            print("Checking download PDF...")
            res = await client.get("http://localhost:8000/api/resume-optimize/217d083d-da79-40e4-92b7-13ad928374c7/download?format=pdf", headers=headers)
            print("Download PDF Status:", res.status_code)
            with open("error_output_pdf.json", "w") as f:
                f.write(res.text[:1000]) # save HTML or JSON
                
        except Exception as e:
            print("Error in download test:", e)

if __name__ == "__main__":
    asyncio.run(main())
