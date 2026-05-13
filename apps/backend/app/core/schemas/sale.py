from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class SaleItemCreate(BaseModel):
    product_id: int
    quantity: int = Field(gt=0)


class SaleItemRead(BaseModel):
    id: int
    product_id: int
    product_name: str | None = None
    quantity: int
    unit_price: Decimal
    subtotal: Decimal

    model_config = ConfigDict(from_attributes=True)


class SaleCreate(BaseModel):
    client_id: int
    items: list[SaleItemCreate] = Field(min_length=1)


class SaleRead(BaseModel):
    id: int
    client_id: int
    user_id: int
    client_name: str | None = None
    total_amount: Decimal
    discount: Decimal
    final_amount: Decimal
    created_at: datetime | None = None
    items: list[SaleItemRead] = []

    model_config = ConfigDict(from_attributes=True)
