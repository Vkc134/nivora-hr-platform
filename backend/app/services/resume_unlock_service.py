"""
resume_unlock_service.py

Automatically approves pending resume access requests for an HR user
after they upgrade their subscription plan.

Called from hr_subscription_router.py after a successful payment verification.

Safety rules:
- Only approves up to what the new plan allows.
- Never exceeds the plan's resume_unlock_limit.
- Unlimited plans (-1) approve all pending requests.
- Does NOT touch admin approval workflow for non-upgraded HR users.
"""

from uuid import UUID
from app.models import Application
from app.services.subscription_service import (
    get_active_subscription,
    get_monthly_usage,
    increment_resume_unlock_usage,
)
from app.models_subscription import SubscriptionPlan


async def auto_approve_pending_requests(hr_id: UUID) -> int:
    """
    Finds all pending resume requests for the given HR user and auto-approves
    as many as the newly activated plan allows.

    Returns the number of requests that were approved.
    """

    # Get active subscription (just created by upgrade)
    subscription = await get_active_subscription(hr_id)
    if not subscription:
        # No active subscription — nothing to do (free plan, admin handles manually)
        return 0

    # Load the plan details
    plan = await SubscriptionPlan.find_one(SubscriptionPlan.id == subscription.plan_id)
    if not plan:
        return 0

    # Unlimited plan (-1) → approve all
    is_unlimited = plan.resume_unlocks_limit == -1

    # Current usage this month
    usage = await get_monthly_usage(hr_id)
    current_used = usage.unlocks_used

    # Find all applications where:
    # - This HR requested resume access
    # - Admin has NOT yet approved them (pending in queue)
    pending_apps = await Application.find(
        Application.requested_by_hr_id == hr_id,
        Application.resume_requested_by_hr == True,
        Application.resume_unlocked_by_admin == False,
    ).to_list()

    if not pending_apps:
        return 0

    approved_count = 0

    for app in pending_apps:
        # Check capacity before approving each one (unless unlimited)
        if not is_unlimited:
            if current_used >= plan.resume_unlocks_limit:
                break  # Plan limit reached — stop approving

        # Auto-approve: mark as unlocked by admin (same flag, no new field needed)
        app.resume_unlocked_by_admin = True
        await app.save()

        # Track usage
        await increment_resume_unlock_usage(hr_id)
        current_used += 1
        approved_count += 1

    return approved_count
