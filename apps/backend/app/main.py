from contextlib import asynccontextmanager
import logging
import traceback

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import inspect, text
from sqlalchemy.exc import SQLAlchemyError

from app.core.config import get_settings
from app.core.database.base import Base
from app.core.database.connection import engine
from app.core.models import client, product, sale, sale_item, user  # noqa: F401
from app.core.routes.auth import router as auth_router
from app.core.routes.clients import router as clients_router
from app.core.routes.dashboard import router as dashboard_router
from app.core.routes.products import router as products_router
from app.core.routes.sales import router as sales_router

logger = logging.getLogger("loja_ag")
logging.basicConfig(level=logging.INFO)

settings = get_settings()


def _ensure_schema() -> None:
    Base.metadata.create_all(bind=engine)
    inspector = inspect(engine)

    if "products" in inspector.get_table_names():
        columns = {col["name"] for col in inspector.get_columns("products")}
        if "weight" not in columns:
            with engine.begin() as conn:
                conn.execute(text("ALTER TABLE products ADD COLUMN weight numeric(10,3)"))

    if "sales" in inspector.get_table_names():
        columns = {col["name"] for col in inspector.get_columns("sales")}
        with engine.begin() as conn:
            if "total_amount" not in columns:
                conn.execute(text("ALTER TABLE sales ADD COLUMN total_amount numeric(12,2)"))
                if "amount" in columns:
                    conn.execute(text("UPDATE sales SET total_amount = amount WHERE total_amount IS NULL"))
                else:
                    conn.execute(text("UPDATE sales SET total_amount = 0 WHERE total_amount IS NULL"))
                conn.execute(text("ALTER TABLE sales ALTER COLUMN total_amount SET NOT NULL"))
            if "discount" not in columns:
                conn.execute(text("ALTER TABLE sales ADD COLUMN discount numeric(12,2) NOT NULL DEFAULT 0"))
            if "final_amount" not in columns:
                conn.execute(text("ALTER TABLE sales ADD COLUMN final_amount numeric(12,2)"))
                if "amount" in columns:
                    conn.execute(text("UPDATE sales SET final_amount = amount WHERE final_amount IS NULL"))
                else:
                    conn.execute(text("UPDATE sales SET final_amount = total_amount WHERE final_amount IS NULL"))
                conn.execute(text("ALTER TABLE sales ALTER COLUMN final_amount SET NOT NULL"))
            if "amount" in columns:
                conn.execute(text("ALTER TABLE sales ALTER COLUMN amount DROP NOT NULL"))
            if "sale_date" in columns:
                conn.execute(text("ALTER TABLE sales ALTER COLUMN sale_date DROP NOT NULL"))
            if "status" in columns:
                conn.execute(text("ALTER TABLE sales ALTER COLUMN status DROP NOT NULL"))


@asynccontextmanager
async def lifespan(app: FastAPI):
    _ensure_schema()
    yield


app = FastAPI(title=settings.app_name, version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(HTTPException)
async def http_exception_handler(_: Request, exc: HTTPException):
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.detail})


@app.exception_handler(SQLAlchemyError)
async def sqlalchemy_exception_handler(_: Request, exc: SQLAlchemyError):
    logger.error("SQLAlchemy error: %s\n%s", exc, traceback.format_exc())
    return JSONResponse(
        status_code=500,
        content={"detail": f"Erro no banco de dados: {exc.__class__.__name__}: {str(exc)[:300]}"},
    )


@app.exception_handler(Exception)
async def global_exception_handler(_: Request, exc: Exception):
    logger.error("Unhandled error: %s\n%s", exc, traceback.format_exc())
    return JSONResponse(
        status_code=500,
        content={"detail": f"Erro interno: {exc.__class__.__name__}: {str(exc)[:300]}"},
    )


@app.get("/")
def root():
    return {"message": "Loja AG API funcionando"}


app.include_router(auth_router, prefix=settings.api_v1_prefix)
app.include_router(clients_router, prefix=settings.api_v1_prefix)
app.include_router(products_router, prefix=settings.api_v1_prefix)
app.include_router(sales_router, prefix=settings.api_v1_prefix)
app.include_router(dashboard_router, prefix=settings.api_v1_prefix)
