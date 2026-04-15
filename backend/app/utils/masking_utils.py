from uuid import UUID

def mask_candidate_name(full_name: str, app_id: UUID) -> str:
    """Masks name into Candidate #ShortID"""
    short_id = str(app_id)[:8]
    return f"Candidate #{short_id}"

def mask_email() -> str:
    """Masks email address"""
    return "Hidden"

def mask_phone() -> str:
    """Masks phone number"""
    return "Hidden"
