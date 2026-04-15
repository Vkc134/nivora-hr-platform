from pydantic import BaseModel, Field
from beanie import Document
from typing import Optional
from datetime import datetime
from uuid import UUID, uuid4

class SubscriptionPlan(Document):
    id: UUID = Field(default_factory=uuid4)
    name: str # e.g., "Free", "Basic", "Pro"
    price: float
    currency: str = "INR"
    resume_unlocks_limit: int # -1 for unlimited
    razorpay_plan_id: Optional[str] = None
    description: str = ""
    is_active: bool = True

    class Settings:
        name = "subscription_plans"

class HRSubscription(Document):
    id: UUID = Field(default_factory=uuid4)
    user_id: UUID
    plan_id: UUID
    razorpay_subscription_id: Optional[str] = None
    razorpay_payment_id: Optional[str] = None
    razorpay_order_id: Optional[str] = None
    status: str = "active" # active, pending, canceled
    current_period_start: datetime = Field(default_factory=datetime.utcnow)
    current_period_end: datetime
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "hr_subscriptions"

class SubscriptionUsage(Document):
    id: UUID = Field(default_factory=uuid4)
    user_id: UUID
    month: str # e.g., "YYYY-MM"
    unlocks_used: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "subscription_usages"
