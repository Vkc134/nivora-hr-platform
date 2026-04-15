from fastapi import APIRouter, Depends, HTTPException, status, Request
from typing import List, Optional
from uuid import UUID
from datetime import datetime
from app.models import User, CMSPage, CMSAsset, AppRole
from app.schemas import CMSPageCreate, CMSPageUpdate, CMSPageOut, CMSAssetCreate, CMSAssetOut
from app.auth_utils import require_role
from app.audit_utils import log_action

router = APIRouter()

# --- CMS Pages ---

@router.get("/pages", response_model=List[CMSPageOut])
async def list_cms_pages(current_user: User = Depends(require_role(AppRole.admin))):
    """
    Return all CMSPage documents sorted by updated_at desc
    """
    return await CMSPage.find_all().sort(-CMSPage.updated_at).to_list()

@router.get("/pages/{slug}", response_model=CMSPageOut)
async def get_cms_page_by_slug(slug: str):
    """
    Fetch single page by slug
    """
    page = await CMSPage.find_one(CMSPage.slug == slug)
    if not page:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Page with slug '{slug}' not found"
        )
    return page

@router.post("/pages", response_model=CMSPageOut, status_code=status.HTTP_201_CREATED)
async def create_cms_page(
    data: CMSPageCreate,
    request: Request,
    current_user: User = Depends(require_role(AppRole.admin))
):
    """
    Create new page with slug uniqueness validation
    """
    # Check if slug exists
    existing = await CMSPage.find_one(CMSPage.slug == data.slug)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A page with this slug already exists"
        )
    
    new_page = CMSPage(
        **data.model_dump(),
        updated_by=current_user.id,
        updated_at=datetime.utcnow()
    )
    await new_page.insert()
    
    await log_action(
        user_id=current_user.id,
        action_type="CMS_PAGE_CREATED",
        entity_type="CMS_PAGE",
        entity_id=new_page.id,
        request=request
    )
    
    return new_page

@router.put("/pages/{page_id}", response_model=CMSPageOut)
async def update_cms_page(
    page_id: UUID,
    data: CMSPageUpdate,
    request: Request,
    current_user: User = Depends(require_role(AppRole.admin))
):
    """
    Update title, content_html, seo_title, seo_description
    """
    page = await CMSPage.find_one(CMSPage.id == page_id)
    if not page:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Page not found"
        )
    
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(page, key, value)
    
    page.updated_by = current_user.id
    page.updated_at = datetime.utcnow()
    await page.save()
    
    await log_action(
        user_id=current_user.id,
        action_type="CMS_PAGE_UPDATED",
        entity_type="CMS_PAGE",
        entity_id=page.id,
        request=request
    )
    
    return page

@router.delete("/pages/{page_id}")
async def delete_cms_page(
    page_id: UUID,
    request: Request,
    current_user: User = Depends(require_role(AppRole.admin))
):
    """
    Delete page safely
    """
    page = await CMSPage.find_one(CMSPage.id == page_id)
    if not page:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Page not found"
        )
    
    await page.delete()
    
    await log_action(
        user_id=current_user.id,
        action_type="CMS_PAGE_DELETED",
        entity_type="CMS_PAGE",
        entity_id=page.id,
        request=request
    )
    
    return {"message": "Page deleted successfully"}


# --- CMS Assets ---

@router.get("/assets", response_model=List[CMSAssetOut])
async def list_cms_assets(current_user: User = Depends(require_role(AppRole.admin))):
    """
    Return all CMSAsset documents
    """
    return await CMSAsset.find_all().sort(-CMSAsset.created_at).to_list()

@router.post("/assets", response_model=CMSAssetOut, status_code=status.HTTP_201_CREATED)
async def create_cms_asset(
    data: CMSAssetCreate,
    current_user: User = Depends(require_role(AppRole.admin))
):
    """
    Create new CMS asset
    """
    new_asset = CMSAsset(
        **data.model_dump(),
        created_at=datetime.utcnow()
    )
    await new_asset.insert()
    return new_asset

@router.patch("/assets/{asset_id}/toggle")
async def toggle_asset_active(
    asset_id: UUID,
    current_user: User = Depends(require_role(AppRole.admin))
):
    """
    Toggle active_flag for an asset
    """
    asset = await CMSAsset.find_one(CMSAsset.id == asset_id)
    if not asset:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Asset not found"
        )
    
    asset.active_flag = not asset.active_flag
    await asset.save()
    return {"id": asset.id, "active_flag": asset.active_flag}

@router.delete("/assets/{asset_id}")
async def delete_cms_asset(
    asset_id: UUID,
    current_user: User = Depends(require_role(AppRole.admin))
):
    """
    Delete asset
    """
    asset = await CMSAsset.find_one(CMSAsset.id == asset_id)
    if not asset:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Asset not found"
        )
    
    await asset.delete()
    return {"message": "Asset deleted successfully"}
