from app.core.schemas.auth import Token, TokenData, UserCreate, UserLogin, UserRead
from app.core.schemas.client import ClientCreate, ClientRead, ClientUpdate
from app.core.schemas.dashboard import DashboardMetrics, LowStockProduct
from app.core.schemas.product import (
    PaginatedProducts,
    ProductCreate,
    ProductRead,
    ProductUpdate,
)
from app.core.schemas.sale import SaleCreate, SaleItemCreate, SaleItemRead, SaleRead
