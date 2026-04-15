import os
from uuid import UUID
from datetime import datetime
from typing import Tuple
from app.models_subscription import HRSubscription, SubscriptionUsage, SubscriptionPlan

async def get_active_subscription(hr_id: UUID):
    now = datetime.utcnow()
    sub = await HRSubscription.find_one(HRSubscription.user_id == hr_id, HRSubscription.status == "active")
    
    # Handle subscription expiry
    if sub and sub.current_period_end and sub.current_period_end < now:
        sub.status = "expired"
        await sub.save()
        return None
        
    return sub

async def get_monthly_usage(hr_id: UUID):
    current_month = datetime.utcnow().strftime("%Y-%m")
    usage = await SubscriptionUsage.find_one(
        SubscriptionUsage.user_id == hr_id, 
        SubscriptionUsage.month == current_month
    )
    if not usage:
        usage = SubscriptionUsage(user_id=hr_id, month=current_month, unlocks_used=0)
        await usage.insert()
    return usage

async def increment_resume_unlock_usage(hr_id: UUID):
    usage = await get_monthly_usage(hr_id)
    usage.unlocks_used += 1
    await usage.save()
    return usage

async def check_resume_unlock_permission(hr_id: UUID) -> Tuple[bool, int, int]:
    """
    Returns (is_allowed, limit, unlocks_used)
    limit = -1 implies unlimited
    """
    subscription = await get_active_subscription(hr_id)
    usage = await get_monthly_usage(hr_id)
    
    limit = 30 # Default Free base limit
    
    if subscription:
        plan = await SubscriptionPlan.find_one(SubscriptionPlan.id == subscription.plan_id)
        if plan:
            limit = plan.resume_unlocks_limit
            
    if limit == -1:
        return True, limit, usage.unlocks_used
        
    if usage.unlocks_used < limit:
        return True, limit, usage.unlocks_used
        
    return False, limit, usage.unlocks_used
