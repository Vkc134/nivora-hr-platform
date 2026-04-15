import os
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from app.models import Company, OrganizationUser, User, AppRole
from app.schemas import CompanyCreate, CompanyOut, CompanyUpdate, OrganizationUserOut
from app.auth_utils import get_current_user, require_role
from uuid import UUID
from pydantic import BaseModel

router = APIRouter()

@router.get("/", response_model=List[CompanyOut])
async def list_companies():
    return await Company.find_all().to_list()

@router.post("/", response_model=CompanyOut)
async def create_company(
    data: CompanyCreate,
    user: User = Depends(require_role(AppRole.hr, AppRole.admin))
):
    company = Company(**data.model_dump(), created_by=user.id)
    await company.insert()
    
    # Auto-join creator as manager
    org_user = OrganizationUser(
        organization_id=company.id,
        company_id=company.id,
        user_id=user.id,
        role="manager",
        company_role="manager",
        status="active"
    )
    await org_user.insert()
    
    # Update user's company_id
    user.company_id = company.id
    await user.save()
    
    return company

@router.get("/{company_id}", response_model=CompanyOut)
async def get_company(company_id: UUID):
    company = await Company.find_one(Company.id == company_id)
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    return company

@router.post("/{company_id}/invite-hr")
async def invite_hr_to_company(
    company_id: UUID,
    email: str = Query(...),
    user: User = Depends(require_role(AppRole.hr, AppRole.admin))
):
    # Verify company exists
    company = await Company.find_one(Company.id == company_id)
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    # Find target user
    target_user = await User.find_one(User.email == email)
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found with this email")
    
    if target_user.role != AppRole.hr:
        raise HTTPException(status_code=400, detail="Only HR users can be added to a company team")

    # Check if already in ANY company
    if target_user.company_id:
        raise HTTPException(status_code=400, detail="User is already associated with a company")

    # Check if already invited or member
    existing = await OrganizationUser.find_one(
        OrganizationUser.company_id == company_id,
        OrganizationUser.user_id == target_user.id
    )
    if existing:
        raise HTTPException(status_code=400, detail=f"User already has status: {existing.status}")

    # Create pending invitation
    org_user = OrganizationUser(
        organization_id=company_id,
        company_id=company_id,
        user_id=target_user.id,
        role="recruiter",
        company_role="recruiter",
        status="pending"
    )
    await org_user.insert()
    
    return {"message": f"Invitation sent to {email}"}

@router.get("/invites/pending", response_model=List[dict])
async def list_my_pending_invites(user: User = Depends(get_current_user)):
    invites = await OrganizationUser.find(
        OrganizationUser.user_id == user.id,
        OrganizationUser.status == "pending"
    ).to_list()
    
    results = []
    for inv in invites:
        company = await Company.find_one(Company.id == inv.company_id)
        results.append({
            "id": inv.id,
            "company_name": company.name if company else "Unknown",
            "company_id": inv.company_id,
            "role": inv.role,
            "invited_at": inv.joined_at
        })
    return results

class InviteResponse(BaseModel):
    action: str # 'accept' or 'decline'

@router.post("/invites/{invite_id}/respond")
async def respond_to_invite(
    invite_id: UUID,
    data: InviteResponse,
    user: User = Depends(get_current_user)
):
    invite = await OrganizationUser.find_one(
        OrganizationUser.id == invite_id,
        OrganizationUser.user_id == user.id
    )
    if not invite:
        raise HTTPException(status_code=404, detail="Invitation not found")
        
    if data.action == "accept":
        invite.status = "active"
        await invite.save()
        
        # Link user to company
        user.company_id = invite.company_id
        await user.save()
        
        return {"message": "Invitation accepted"}
    elif data.action == "decline":
        await invite.delete()
        return {"message": "Invitation declined"}
    else:
        raise HTTPException(status_code=400, detail="Invalid action")


@router.get("/{company_id}/team")
async def get_company_team(
    company_id: UUID,
    user: User = Depends(require_role(AppRole.hr, AppRole.admin)),
):
    from app.profile_utils import get_profile_by_user
    # Find all organization mappings for this company
    org_links = await OrganizationUser.find(OrganizationUser.company_id == company_id).to_list()
    
    team_list = []
    for link in org_links:
        member = await User.find_one(User.id == link.user_id)
        if not member:
            continue
            
        profile = await get_profile_by_user(member)
        team_list.append({
            "user_id": member.id,
            "email": member.email,
            "role": link.role, # Use the role from OrganizationUser for company-specific role
            "company_role": link.company_role,
            "full_name": profile.full_name if profile else "Unknown",
            "avatar_url": profile.avatar_url if profile else None,
            "company_id": link.company_id, # Use company_id from link, as user.company_id might be null for pending
            "status": link.status, # Include the actual status (active, pending)
            "joined_at": link.joined_at
        })
    
    return team_list
