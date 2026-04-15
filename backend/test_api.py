import os
import requests
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv("OPENROUTER_API_KEY")

if not api_key:
    print("No API key found in .env")
    exit(1)

print(f"API Key starting with: {api_key[:10]}...")

headers = {
    "Authorization": f"Bearer {api_key}",
    "Content-Type": "application/json"
}

# Try stepfun flash free
model_id = "stepfun/step-3.5-flash:free"

payload = {
    "model": model_id,
    "messages": [
        {"role": "user", "content": "Say hello"}
    ]
}

try:
    print(f"Testing model: {model_id}")
    response = requests.post("https://openrouter.ai/api/v1/chat/completions", headers=headers, json=payload, timeout=20)
    print(f"Status: {response.status_code}")
    print(f"Response: {response.text}")
except Exception as e:
    print(f"Error: {e}")
