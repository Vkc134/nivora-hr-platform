import requests
import json

response = requests.get("https://openrouter.ai/api/v1/models")
if response.status_code == 200:
    models = response.json().get("data", [])
    free_models = [m["id"] for m in models if float(m.get("pricing", {}).get("prompt", 1)) == 0]
    print(f"Found {len(free_models)} free models.")
    for m_id in free_models[:10]:
        print(f" - {m_id}")
else:
    print(f"Error: {response.status_code}")
