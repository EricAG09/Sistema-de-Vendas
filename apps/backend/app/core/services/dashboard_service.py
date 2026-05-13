from calendar import monthrange
from datetime import date, datetime, time
from decimal import Decimal

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.models.client import Client
from app.core.models.product import Product
from app.core.models.sale import Sale
from app.core.schemas.dashboard import DashboardMetrics, LowStockProduct


class DashboardService:
    def __init__(self, db: Session):
        self.db = db

    def get_metrics(self, user_id: int) -> DashboardMetrics:
        today = date.today()
        start_of_month = datetime.combine(date(today.year, today.month, 1), time.min)
        last_day = monthrange(today.year, today.month)[1]
        end_of_month = datetime.combine(date(today.year, today.month, last_day), time.max)

        monthly_revenue = (
            self.db.query(func.coalesce(func.sum(Sale.final_amount), 0))
            .filter(
                Sale.user_id == user_id,
                Sale.created_at >= start_of_month,
                Sale.created_at <= end_of_month,
            )
            .scalar()
        )
        total_sales = (
            self.db.query(func.count(Sale.id)).filter(Sale.user_id == user_id).scalar() or 0
        )
        total_clients = (
            self.db.query(func.count(Client.id)).filter(Client.user_id == user_id).scalar() or 0
        )
        total_products = (
            self.db.query(func.count(Product.id)).filter(Product.user_id == user_id).scalar() or 0
        )

        lowest = (
            self.db.query(Product)
            .filter(Product.user_id == user_id)
            .order_by(Product.stock_quantity.asc(), Product.name.asc())
            .first()
        )
        lowest_stock = (
            LowStockProduct(id=lowest.id, name=lowest.name, stock_quantity=lowest.stock_quantity)
            if lowest is not None
            else None
        )

        revenue = Decimal(str(monthly_revenue or 0))
        return DashboardMetrics(
            total_sold_month=revenue,
            monthly_revenue=revenue,
            total_sales=int(total_sales),
            total_clients=int(total_clients),
            total_products=int(total_products),
            lowest_stock_product=lowest_stock,
        )
