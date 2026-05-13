from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database.connection import get_db
from app.core.models.user import User
from app.core.schemas.auth import Token, UserCreate, UserLogin, UserRead
from app.core.security import get_current_user
from app.core.services.auth_service import AuthService

router = APIRouter(prefix="/auth", tags=["Auth"])


def get_auth_service(db: Session = Depends(get_db)) -> AuthService:
    return AuthService(db)


@router.post("/register", response_model=Token)
def register(payload: UserCreate, service: AuthService = Depends(get_auth_service)):
    return service.register(payload)


@router.post("/login", response_model=Token)
def login(payload: UserLogin, service: AuthService = Depends(get_auth_service)):
    return service.login(payload)


@router.get("/me", response_model=UserRead)
def me(current_user: User = Depends(get_current_user)):
    return current_user
