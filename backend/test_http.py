import asyncio
import httpx

async def test_endpoint():
    async with httpx.AsyncClient() as client:
        # login as user
        login_data = {
            "email": "teststudent@careercompass.com",
            "password": "password123",
            "role": "student"
        }
        res = await client.post("http://localhost:8000/api/auth/login", json=login_data)
        if res.status_code != 200:
            print("Login failed:", res.text)
            # Try to register
            reg_data = {
                "email": "teststudent@careercompass.com",
                "password": "password123",
                "full_name": "Test Student",
                "role": "student"
            }
            res = await client.post("http://localhost:8000/api/auth/signup", json=reg_data)
            print("Register:", res.text)
            res = await client.post("http://localhost:8000/api/auth/login", json=login_data)
            if res.status_code != 200:
                print("Registration/Login failed again.")
                return

        token = res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        # Test apply-edit with arbitrary sessionId
        payload = {
            "session_id": "217d083d-da79-40e4-92b7-13ad928374c7",
            "edit_type": "manual_edit",
            "new_text": "Updated text via API",
            "change_summary": "Testing API errors"
        }
        
        res = await client.post("http://localhost:8000/api/resume-optimize/apply-edit", json=payload, headers=headers)
        print("Apply-edit Status:", res.status_code)
        print("Apply-edit Response:", res.text)
        
        # Let's also check download
        print("\nChecking download...")
        res = await client.get(
            "http://localhost:8000/api/resume-optimize/217d083d-da79-40e4-92b7-13ad928374c7/download?format=pdf",
            headers=headers
        )
        print("Download Status:", res.status_code)
        print("Download Response:", res.text[:200]) # only print start just in case it's binary

if __name__ == "__main__":
    asyncio.run(test_endpoint())
