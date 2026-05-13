from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database.connection import get_db
from app.core.models.user import User
from app.core.schemas.client import ClientCreate, ClientRead, ClientUpdate
from app.core.security import get_current_user
from app.core.services.client_service import ClientService

router = APIRouter(prefix="/clients", tags=["Clients"])


def get_client_service(db: Session = Depends(get_db)) -> ClientService:
    return ClientService(db)


@router.get("", response_model=list[ClientRead])
def list_clients(
    current_user: User = Depends(get_current_user),
    service: ClientService = Depends(get_client_service),
):
    return service.list_clients(current_user.id)


@router.post("", response_model=ClientRead, status_code=status.HTTP_201_CREATED)
def create_client(
    payload: ClientCreate,
    current_user: User = Depends(get_current_user),
    service: ClientService = Depends(get_client_service),
):
    return service.create_client(current_user.id, payload)


@router.get("/{client_id}", response_model=ClientRead)
def get_client(
    client_id: int,
    current_user: User = Depends(get_current_user),
    service: ClientService = Depends(get_client_service),
):
    return service.get_client(current_user.id, client_id)


@router.put("/{client_id}", response_model=ClientRead)
def update_client(
    client_id: int,
    payload: ClientUpdate,
    current_user: User = Depends(get_current_user),
    service: ClientService = Depends(get_client_service),
):
    return service.update_client(current_user.id, client_id, payload)


@router.delete("/{client_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_client(
    client_id: int,
    current_user: User = Depends(get_current_user),
    service: ClientService = Depends(get_client_service),
):
    service.delete_client(current_user.id, client_id)
    return None
