from typing import Optional
from uuid import UUID
from datetime import datetime
from fastapi import Request
from app.models import AuditLog

async def log_action(
    user_id: UUID,
    action_type: str,
    entity_type: str,
    entity_id: UUID,
    request: Optional[Request] = None
):
    """
    Utility function to record an audit log entry in the database.
    """
    ip_address = None
    if request:
        ip_address = request.client.host if request.client else None
        
    log = AuditLog(
        user_id=user_id,
        action_type=action_type,
        entity_type=entity_type,
        entity_id=entity_id,
        ip_address=ip_address,
        timestamp=datetime.utcnow()
    )
    await log.insert()
