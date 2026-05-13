from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.models.client import Client
from app.core.schemas.client import ClientCreate, ClientUpdate


class ClientService:
    def __init__(self, db: Session):
        self.db = db

    def list_clients(self, user_id: int):
        return self.db.query(Client).filter(Client.user_id == user_id).order_by(Client.created_at.desc()).all()

    def create_client(self, user_id: int, payload: ClientCreate) -> Client:
        client = Client(user_id=user_id, **payload.model_dump())
        self.db.add(client)
        self.db.commit()
        self.db.refresh(client)
        return client

    def get_client(self, user_id: int, client_id: int) -> Client:
        client = self.db.query(Client).filter(Client.id == client_id, Client.user_id == user_id).first()
        if client is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cliente não encontrado.")
        return client

    def update_client(self, user_id: int, client_id: int, payload: ClientUpdate) -> Client:
        client = self.get_client(user_id, client_id)
        for field, value in payload.model_dump(exclude_unset=True).items():
            setattr(client, field, value)
        self.db.commit()
        self.db.refresh(client)
        return client

    def delete_client(self, user_id: int, client_id: int) -> None:
        client = self.get_client(user_id, client_id)
        self.db.delete(client)
        self.db.commit()
