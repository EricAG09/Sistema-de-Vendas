from decimal import ROUND_HALF_UP, Decimal

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.models.client import Client
from app.core.models.product import Product
from app.core.models.sale import Sale
from app.core.models.sale_item import SaleItem
from app.core.schemas.sale import SaleCreate, SaleItemCreate

DISCOUNT_THRESHOLD = Decimal("100.00")
DISCOUNT_RATE = Decimal("0.05")
TWO_PLACES = Decimal("0.01")


def _money(value: Decimal) -> Decimal:
    return value.quantize(TWO_PLACES, rounding=ROUND_HALF_UP)


def _calculate_discount(total: Decimal) -> Decimal:
    if total > DISCOUNT_THRESHOLD:
        return _money(total * DISCOUNT_RATE)
    return Decimal("0.00")


class SaleService:
    def __init__(self, db: Session):
        self.db = db

    def list_sales(self, user_id: int) -> list[Sale]:
        return (
            self.db.query(Sale)
            .filter(Sale.user_id == user_id)
            .order_by(Sale.created_at.desc())
            .all()
        )

    def get_sale(self, user_id: int, sale_id: int) -> Sale:
        sale = self.db.query(Sale).filter(Sale.id == sale_id, Sale.user_id == user_id).first()
        if sale is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Venda não encontrada.")
        return sale

    def create_sale(self, user_id: int, payload: SaleCreate) -> Sale:
        client = (
            self.db.query(Client)
            .filter(Client.id == payload.client_id, Client.user_id == user_id)
            .first()
        )
        if client is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Cliente não encontrado para este usuário.",
            )

        products = self._load_products(user_id, payload.items)
        items, total = self._build_items(payload.items, products)
        discount = _calculate_discount(total)
        final_amount = _money(total - discount)

        sale = Sale(
            user_id=user_id,
            client_id=payload.client_id,
            total_amount=total,
            discount=discount,
            final_amount=final_amount,
            items=items,
        )

        try:
            self.db.add(sale)
            for item in items:
                product = products[item.product_id]
                product.stock_quantity -= item.quantity
            self.db.commit()
        except Exception:
            self.db.rollback()
            raise

        self.db.refresh(sale)
        return sale

    def delete_sale(self, user_id: int, sale_id: int) -> None:
        sale = self.get_sale(user_id, sale_id)
        try:
            for item in sale.items:
                if item.product is not None:
                    item.product.stock_quantity += item.quantity
            self.db.delete(sale)
            self.db.commit()
        except Exception:
            self.db.rollback()
            raise

    def _load_products(self, user_id: int, items: list[SaleItemCreate]) -> dict[int, Product]:
        ids = {item.product_id for item in items}
        rows = (
            self.db.query(Product)
            .filter(Product.user_id == user_id, Product.id.in_(ids))
            .all()
        )
        products = {row.id: row for row in rows}

        missing = ids - products.keys()
        if missing:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Produto(s) não encontrado(s): {sorted(missing)}",
            )
        return products

    def _build_items(
        self,
        payload_items: list[SaleItemCreate],
        products: dict[int, Product],
    ) -> tuple[list[SaleItem], Decimal]:
        items: list[SaleItem] = []
        total = Decimal("0.00")

        for entry in payload_items:
            product = products[entry.product_id]
            if entry.quantity > product.stock_quantity:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Estoque insuficiente para '{product.name}'. Disponível: {product.stock_quantity}.",
                )
            unit_price = Decimal(product.price)
            subtotal = _money(unit_price * entry.quantity)
            total += subtotal

            items.append(
                SaleItem(
                    product_id=product.id,
                    quantity=entry.quantity,
                    unit_price=unit_price,
                    subtotal=subtotal,
                )
            )

        return items, _money(total)
