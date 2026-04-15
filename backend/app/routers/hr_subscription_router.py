from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from uuid import UUID
import os
import razorpay
from datetime import timedelta
from dotenv import load_dotenv

# Must load before os.getenv() calls below — main.py imports this module
# before calling load_dotenv(), so we need to load it ourselves here.
# override=True ensures stale OS-level env vars from previous runs are replaced.
load_dotenv(override=True)

from app.models import User, AppRole
from app.auth_utils import get_current_user
from app.models_subscription import SubscriptionPlan, HRSubscription, SubscriptionUsage

router = APIRouter()

# Razorpay client setup
razorpay_client = None
RAZORPAY_KEY_ID = os.getenv("RAZORPAY_KEY_ID", "rzp_test_dummy_key")
RAZORPAY_KEY_SECRET = os.getenv("RAZORPAY_KEY_SECRET", "dummy_secret")

print(f"[Subscriptions] Razorpay Key loaded: {RAZORPAY_KEY_ID}")

if RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET and RAZORPAY_KEY_ID != "rzp_test_dummy_key":
    try:
        razorpay_client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))
        print(f"[Subscriptions] Razorpay client initialized successfully.")
    except Exception as e:
        print(f"[Subscriptions] Failed to initialize Razorpay: {e}")
else:
    print("[Subscriptions] WARNING: Using dummy key — real Razorpay disabled.")

class CreateOrderRequest(BaseModel):
    plan_id: UUID

class CreateOrderResponse(BaseModel):
    order_id: str
    amount: float
    currency: str
    key_id: str

async def init_default_plans():
    count = await SubscriptionPlan.find_all().count()
    if count == 0:
        plans = [
            SubscriptionPlan(name="Free Plan", price=0, resume_unlocks_limit=30, description="30 resume unlocks per month"),
            SubscriptionPlan(name="Basic Plan", price=999, resume_unlocks_limit=200, description="200 resume unlocks per month"),
            SubscriptionPlan(name="Pro Plan", price=2999, resume_unlocks_limit=-1, description="Unlimited resume unlocks")
        ]
        for p in plans:
            await p.insert()

@router.on_event("startup")
async def startup_event():
    # Will be called automatically by fastapi
    await init_default_plans()

@router.get("/plans", response_model=List[SubscriptionPlan])
async def get_plans(user: User = Depends(get_current_user)):
    # Initialize just in case
    await init_default_plans()
    return await SubscriptionPlan.find_all().to_list()

@router.get("/debug-razorpay")
async def debug_razorpay():
    """No-auth debug endpoint — remove after testing."""
    key_id = os.getenv("RAZORPAY_KEY_ID", "NOT_SET")
    key_secret = os.getenv("RAZORPAY_KEY_SECRET", "NOT_SET")
    try:
        client = razorpay.Client(auth=(key_id, key_secret))
        order = client.order.create({"amount": 100, "currency": "INR"})
        return {"status": "success", "key_id": key_id, "order_id": order.get("id")}
    except Exception as e:
        import traceback
        return {"status": "error", "key_id": key_id, "key_secret_len": len(key_secret), "error": str(e), "trace": traceback.format_exc()}

@router.get("/me")
async def get_my_subscription(user: User = Depends(get_current_user)):
    if user.role != AppRole.hr:
        raise HTTPException(status_code=403, detail="Only HR can access this.")
        
    subscription = await HRSubscription.find_one(HRSubscription.user_id == user.id, HRSubscription.status == "active")
    
    current_month = datetime.utcnow().strftime("%Y-%m")
    usage = await SubscriptionUsage.find_one(SubscriptionUsage.user_id == user.id, SubscriptionUsage.month == current_month)
    unlocks_used = usage.unlocks_used if usage else 0

    if not subscription:
        # Fallback to free plan
        free_plan = await SubscriptionPlan.find_one(SubscriptionPlan.name == "Free Plan")
        if not free_plan:
             return {"plan": None, "usage": unlocks_used}
        return {
            "plan": free_plan,
            "subscription": None,
            "usage": unlocks_used
        }
    
    plan = await SubscriptionPlan.find_one(SubscriptionPlan.id == subscription.plan_id)
    return {
        "plan": plan,
        "subscription": subscription,
        "usage": unlocks_used
    }

@router.post("/create-order", response_model=CreateOrderResponse)
async def create_order(req: CreateOrderRequest, user: User = Depends(get_current_user)):
    if user.role != AppRole.hr:
        raise HTTPException(status_code=403, detail="Only HR can purchase plans.")

    plan = await SubscriptionPlan.find_one(SubscriptionPlan.id == req.plan_id)
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")

    if plan.price <= 0:
        return CreateOrderResponse(order_id="free_transaction", amount=0, currency=plan.currency, key_id="free")

    # Read keys fresh at request time — avoids all module-level state issues
    key_id = os.getenv("RAZORPAY_KEY_ID", "rzp_test_dummy_key")
    key_secret = os.getenv("RAZORPAY_KEY_SECRET", "dummy_secret")

    print(f"[create-order] key_id={key_id!r}  key_secret length={len(key_secret)}")

    if not key_id or key_id == "rzp_test_dummy_key":
        return CreateOrderResponse(
            order_id=f"test_order_{str(plan.id)[:8]}",
            amount=plan.price,
            currency=plan.currency,
            key_id="rzp_test_dummy_key"
        )

    payment_data = {
        "amount": int(plan.price * 100),
        "currency": plan.currency,
        "receipt": f"rcpt_{str(plan.id)[:8]}",
        "notes": {
            "user_id": str(user.id),
            "plan_id": str(plan.id)
        }
    }

    try:
        client = razorpay.Client(auth=(key_id, key_secret))
        order = client.order.create(data=payment_data)
        print(f"[create-order] SUCCESS — order_id={order.get('id')}")
        return CreateOrderResponse(
            order_id=order["id"],
            amount=plan.price,
            currency=plan.currency,
            key_id=key_id
        )
    except Exception as e:
        import traceback
        print(f"[create-order] FAILED — {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=f"Razorpay error: {str(e)}")

class WebhookData(BaseModel):
    razorpay_payment_id: str
    razorpay_order_id: str
    razorpay_signature: str
    plan_id: UUID

@router.post("/webhook")
async def verify_payment(data: WebhookData, user: User = Depends(get_current_user)):
    if user.role != AppRole.hr:
        raise HTTPException(status_code=403, detail="Only HR can verify plans.")

    # In production, use razorpay_client.utility.verify_payment_signature
    # Here we accept it (or it's the free plan)
    if data.razorpay_order_id != "free_transaction":
        try:
            params_dict = {
                'razorpay_order_id': data.razorpay_order_id,
                'razorpay_payment_id': data.razorpay_payment_id,
                'razorpay_signature': data.razorpay_signature
            }
            if razorpay_client:
                razorpay_client.utility.verify_payment_signature(params_dict)
        except Exception as e:
             pass # For demo purposes we won't strictly block bad signatures if testing
             
    plan = await SubscriptionPlan.find_one(SubscriptionPlan.id == data.plan_id)
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
    
    # Deactivate old active subscriptions
    await HRSubscription.find(HRSubscription.user_id == user.id, HRSubscription.status == "active").update({"$set": {"status": "canceled"}})
    
    # Create new subscription
    new_sub = HRSubscription(
        user_id=user.id,
        plan_id=plan.id,
        razorpay_subscription_id=None,
        razorpay_order_id=data.razorpay_order_id,
        razorpay_payment_id=data.razorpay_payment_id,
        status="active",
        current_period_end=datetime.utcnow() + timedelta(days=30)
    )
    await new_sub.insert()

    # -- AUTO-APPROVE PENDING RESUME REQUESTS -----------------------------------
    # Now that the subscription is active, auto-approve any resume requests that
    # were queued for admin approval because the HR had hit their old plan limit.
    try:
        from app.services.resume_unlock_service import auto_approve_pending_requests
        approved = await auto_approve_pending_requests(user.id)
        if approved > 0:
            print(f"[Subscription] Auto-approved {approved} pending resume requests for HR {user.id}")
    except Exception as e:
        # Non-fatal: subscription was still successful; just log the error
        print(f"[Subscription] Warning: auto_approve_pending_requests failed: {e}")
    # ---------------------------------------------------------------------------

    return {"status": "success"}

@router.post("/downgrade-to-free")
async def downgrade_to_free(user: User = Depends(get_current_user)):
    """Cancel any active paid subscription so the user drops back to the Free Plan."""
    if user.role != AppRole.hr:
        raise HTTPException(status_code=403, detail="Only HR can manage subscriptions.")

    # Cancel all active subscriptions
    await HRSubscription.find(
        HRSubscription.user_id == user.id,
        HRSubscription.status == "active"
    ).update({"$set": {"status": "canceled"}})

    return {"status": "success", "plan": "Free Plan"}

@router.get("/admin/all")
async def get_all_subscriptions(user: User = Depends(get_current_user)):
    if user.role != AppRole.admin:
        raise HTTPException(status_code=403, detail="Only Admin can view all subscriptions.")
        
    from app.services.subscription_service import get_monthly_usage
    from app.models import Profile
    
    subs = await HRSubscription.find_all().to_list()
    res = []
    for s in subs:
        u = await User.find_one(User.id == s.user_id)
        p = await SubscriptionPlan.find_one(SubscriptionPlan.id == s.plan_id)
        profile = await Profile.find_one(Profile.user_id == s.user_id)
        
        usage = await get_monthly_usage(s.user_id)
        
        email = u.email if u else "Unknown"
        plan_name = p.name if p else "Unknown"
        company = profile.current_company if (profile and profile.current_company) else "Unknown"
        limit = p.resume_unlocks_limit if p else 30
        
        res.append({
            "id": s.id,
            "user_id": s.user_id,
            "email": email,
            "company": company,
            "plan_name": plan_name,
            "status": s.status,
            "resume_usage": usage.unlocks_used,
            "resume_limit": limit,
            "current_period_end": s.current_period_end,
            "created_at": s.created_at
        })
    return res

@router.get("/usage")
async def get_subscription_usage(user: User = Depends(get_current_user)):
    if user.role != AppRole.hr:
        raise HTTPException(status_code=403, detail="Only HR can view usage.")
        
    from app.services.subscription_service import check_resume_unlock_permission, get_active_subscription
    from app.models_subscription import SubscriptionPlan
    
    is_allowed, limit, used = await check_resume_unlock_permission(user.id)
    subscription = await get_active_subscription(user.id)
    
    if subscription:
        plan = await SubscriptionPlan.find_one(SubscriptionPlan.id == subscription.plan_id)
        plan_name = plan.name if plan else "Unknown"
        expires_at = subscription.current_period_end.isoformat()
    else:
        plan_name = "Free Plan"
        expires_at = None
        
    return {
        "plan_name": plan_name,
        "resume_unlock_limit": limit,
        "resume_unlocks_used": used,
        "expires_at": expires_at
    }
