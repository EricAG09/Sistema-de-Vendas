from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database.connection import get_db
from app.core.models.user import User
from app.core.schemas.sale import SaleCreate, SaleItemRead, SaleRead
from app.core.security import get_current_user
from app.core.services.sale_service import SaleService

router = APIRouter(prefix="/sales", tags=["Sales"])


def get_sale_service(db: Session = Depends(get_db)) -> SaleService:
    return SaleService(db)


def _serialize_items(sale) -> list[SaleItemRead]:
    return [
        SaleItemRead(
            id=item.id,
            product_id=item.product_id,
            product_name=item.product.name if item.product else None,
            quantity=item.quantity,
            unit_price=item.unit_price,
            subtotal=item.subtotal,
        )
        for item in sale.items
    ]


def _serialize(sale) -> SaleRead:
    return SaleRead(
        id=sale.id,
        client_id=sale.client_id,
        user_id=sale.user_id,
        client_name=sale.client.name if sale.client else None,
        total_amount=sale.total_amount,
        discount=sale.discount,
        final_amount=sale.final_amount,
        created_at=sale.created_at,
        items=_serialize_items(sale),
    )


@router.get("", response_model=list[SaleRead])
def list_sales(
    current_user: User = Depends(get_current_user),
    service: SaleService = Depends(get_sale_service),
):
    return [_serialize(sale) for sale in service.list_sales(current_user.id)]


@router.post("", response_model=SaleRead, status_code=status.HTTP_201_CREATED)
def create_sale(
    payload: SaleCreate,
    current_user: User = Depends(get_current_user),
    service: SaleService = Depends(get_sale_service),
):
    return _serialize(service.create_sale(current_user.id, payload))


@router.get("/{sale_id}", response_model=SaleRead)
def get_sale(
    sale_id: int,
    current_user: User = Depends(get_current_user),
    service: SaleService = Depends(get_sale_service),
):
    return _serialize(service.get_sale(current_user.id, sale_id))


@router.delete("/{sale_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_sale(
    sale_id: int,
    current_user: User = Depends(get_current_user),
    service: SaleService = Depends(get_sale_service),
):
    service.delete_sale(current_user.id, sale_id)
    return None
