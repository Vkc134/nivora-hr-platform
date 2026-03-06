from typing import List
from fastapi import APIRouter, Depends
from app.models import User, Company, AppRole
from app.schemas import CompanyCreate, CompanyOut
from app.auth_utils import get_current_user, require_role

router = APIRouter()

@router.get("", response_model=List[CompanyOut])
async def list_companies():
    companies = await Company.find().sort(-Company.created_at).to_list()
    return [CompanyOut.model_validate(c) for c in companies]


@router.post("", response_model=CompanyOut)
async def create_company(
    data: CompanyCreate,
    user: User = Depends(require_role(AppRole.hr, AppRole.admin)),
):
    company = Company(**data.model_dump(), created_by=user.id)
    await company.insert()
    return CompanyOut.model_validate(company)
