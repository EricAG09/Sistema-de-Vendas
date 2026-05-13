from decimal import Decimal

from pydantic import BaseModel


class LowStockProduct(BaseModel):
    id: int
    name: str
    stock_quantity: int


class DashboardMetrics(BaseModel):
    total_sold_month: Decimal = Decimal("0.00")
    monthly_revenue: Decimal = Decimal("0.00")
    total_sales: int = 0
    total_clients: int = 0
    total_products: int = 0
    lowest_stock_product: LowStockProduct | None = None
