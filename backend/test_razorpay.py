import os
from dotenv import load_dotenv
load_dotenv()

KEY_ID = os.getenv("RAZORPAY_KEY_ID")
KEY_SECRET = os.getenv("RAZORPAY_KEY_SECRET")

print(f"Key ID     : {KEY_ID}")
print(f"Key ID len : {len(KEY_ID) if KEY_ID else 0} chars")
print(f"Key Secret : {KEY_SECRET}")
print(f"Secret len : {len(KEY_SECRET) if KEY_SECRET else 0} chars")
print()

import razorpay
try:
    client = razorpay.Client(auth=(KEY_ID, KEY_SECRET))
    order = client.order.create({"amount": 100, "currency": "INR"})
    print("SUCCESS - Keys are valid! Order ID:", order.get("id"))
except Exception as e:
    print(f"FAILED - Razorpay error: {e}")
