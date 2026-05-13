from datetime import timedelta

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.models.user import User
from app.core.schemas.auth import Token, UserCreate, UserLogin, UserRead
from app.core.security import create_access_token, hash_password, verify_password

settings = get_settings()


class AuthService:
    def __init__(self, db: Session):
        self.db = db

    def register(self, payload: UserCreate) -> Token:
        existing_user = self.db.query(User).filter(User.email == payload.email).first()
        if existing_user:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="E-mail já cadastrado.")

        user = User(
            name=payload.name,
            email=payload.email,
            password_hash=hash_password(payload.password),
        )
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return self._build_token_response(user)

    def login(self, payload: UserLogin) -> Token:
        user = self.db.query(User).filter(User.email == payload.email).first()
        if user is None or not verify_password(payload.password, user.password_hash):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Credenciais inválidas.")

        return self._build_token_response(user)

    def _build_token_response(self, user: User) -> Token:
        token = create_access_token({"sub": str(user.id)}, timedelta(minutes=settings.access_token_expire_minutes))
        return Token(access_token=token, user=UserRead.model_validate(user))
