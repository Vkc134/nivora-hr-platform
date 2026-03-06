import requests
import json

def test():
    url = "http://localhost:8000/api/jobs"
    try:
        response = requests.get(url)
        print(f"Status Code: {response.status_code}")
        if response.status_code == 200:
            print(f"Count: {len(response.json())}")
            # print(json.dumps(response.json()[:1], indent=2))
        else:
            print(f"Error: {response.text}")
    except Exception as e:
        print(f"Request failed: {e}")

if __name__ == "__main__":
    test()
