from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.models.product import Product
from app.core.schemas.product import PaginatedProducts, ProductCreate, ProductRead, ProductUpdate


class ProductService:
    def __init__(self, db: Session):
        self.db = db

    def list_products(self, user_id: int, page: int = 1, page_size: int = 20) -> PaginatedProducts:
        page = max(page, 1)
        page_size = max(min(page_size, 100), 1)

        base_query = self.db.query(Product).filter(Product.user_id == user_id)
        total = base_query.count()
        items = (
            base_query.order_by(Product.name.asc())
            .offset((page - 1) * page_size)
            .limit(page_size)
            .all()
        )

        return PaginatedProducts(
            items=[ProductRead.model_validate(item) for item in items],
            total=total,
            page=page,
            page_size=page_size,
        )

    def list_all(self, user_id: int) -> list[Product]:
        return (
            self.db.query(Product)
            .filter(Product.user_id == user_id)
            .order_by(Product.name.asc())
            .all()
        )

    def get(self, user_id: int, product_id: int) -> Product:
        product = (
            self.db.query(Product)
            .filter(Product.id == product_id, Product.user_id == user_id)
            .first()
        )
        if product is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Produto não encontrado.")
        return product

    def create(self, user_id: int, payload: ProductCreate) -> Product:
        product = Product(user_id=user_id, **payload.model_dump())
        self.db.add(product)
        self.db.commit()
        self.db.refresh(product)
        return product

    def update(self, user_id: int, product_id: int, payload: ProductUpdate) -> Product:
        product = self.get(user_id, product_id)
        data = payload.model_dump(exclude_unset=True)

        if "stock_quantity" in data and data["stock_quantity"] < 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Estoque não pode ser negativo.",
            )

        for field, value in data.items():
            setattr(product, field, value)

        self.db.commit()
        self.db.refresh(product)
        return product

    def delete(self, user_id: int, product_id: int) -> None:
        product = self.get(user_id, product_id)
        self.db.delete(product)
        self.db.commit()
