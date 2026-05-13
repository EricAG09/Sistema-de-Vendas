from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.database.connection import get_db
from app.core.models.user import User
from app.core.schemas.product import PaginatedProducts, ProductCreate, ProductRead, ProductUpdate
from app.core.security import get_current_user
from app.core.services.product_service import ProductService

router = APIRouter(prefix="/products", tags=["Products"])


def get_product_service(db: Session = Depends(get_db)) -> ProductService:
    return ProductService(db)


@router.get("", response_model=PaginatedProducts)
def list_products(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    service: ProductService = Depends(get_product_service),
):
    return service.list_products(current_user.id, page=page, page_size=page_size)


@router.get("/all", response_model=list[ProductRead])
def list_all_products(
    current_user: User = Depends(get_current_user),
    service: ProductService = Depends(get_product_service),
):
    return [ProductRead.model_validate(p) for p in service.list_all(current_user.id)]


@router.get("/{product_id}", response_model=ProductRead)
def get_product(
    product_id: int,
    current_user: User = Depends(get_current_user),
    service: ProductService = Depends(get_product_service),
):
    return ProductRead.model_validate(service.get(current_user.id, product_id))


@router.post("", response_model=ProductRead, status_code=status.HTTP_201_CREATED)
def create_product(
    payload: ProductCreate,
    current_user: User = Depends(get_current_user),
    service: ProductService = Depends(get_product_service),
):
    return ProductRead.model_validate(service.create(current_user.id, payload))


@router.put("/{product_id}", response_model=ProductRead)
def update_product(
    product_id: int,
    payload: ProductUpdate,
    current_user: User = Depends(get_current_user),
    service: ProductService = Depends(get_product_service),
):
    return ProductRead.model_validate(service.update(current_user.id, product_id, payload))


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: int,
    current_user: User = Depends(get_current_user),
    service: ProductService = Depends(get_product_service),
):
    service.delete(current_user.id, product_id)
    return None
