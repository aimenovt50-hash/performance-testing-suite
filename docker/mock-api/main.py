from __future__ import annotations

import hashlib
import secrets
import time
from typing import Annotated

from fastapi import Depends, FastAPI, Header, HTTPException, status
from pydantic import BaseModel, EmailStr, Field

app = FastAPI(title="Performance Mock API", version="1.0.0")

USERS: dict[int, dict] = {}
ORDERS: list[dict] = []
TOKENS: dict[str, int] = {}
NEXT_USER_ID = 1
NEXT_ORDER_ID = 1


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)
    name: str = Field(min_length=2)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class OrderItemRequest(BaseModel):
    product_id: str
    quantity: int = Field(ge=1)
    price: float = Field(gt=0)


class OrderCreateRequest(BaseModel):
    items: list[OrderItemRequest] = Field(min_length=1)


def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()


def issue_token(user_id: int) -> str:
    token = secrets.token_urlsafe(24)
    TOKENS[token] = user_id
    return token


def get_current_user(authorization: Annotated[str | None, Header()] = None) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing bearer token")
    token = authorization.removeprefix("Bearer ").strip()
    user_id = TOKENS.get(token)
    if not user_id or user_id not in USERS:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    return USERS[user_id]


@app.on_event("startup")
def seed_user() -> None:
    global NEXT_USER_ID
    user = {
        "id": NEXT_USER_ID,
        "email": "perf.user@company.com",
        "name": "Perf User",
        "role": "user",
        "password_hash": hash_password("PerfPass123!"),
        "is_active": True,
    }
    USERS[NEXT_USER_ID] = user
    NEXT_USER_ID += 1


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "service": "performance-mock-api"}


@app.post("/auth/register", status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest) -> dict:
    global NEXT_USER_ID
    if any(item["email"] == payload.email for item in USERS.values()):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already exists")
    user = {
        "id": NEXT_USER_ID,
        "email": payload.email,
        "name": payload.name,
        "role": "user",
        "password_hash": hash_password(payload.password),
        "is_active": True,
    }
    USERS[NEXT_USER_ID] = user
    token = issue_token(NEXT_USER_ID)
    user_id = NEXT_USER_ID
    NEXT_USER_ID += 1
    time.sleep(0.01)
    return {"access_token": token, "token_type": "bearer", "user_id": user_id}


@app.post("/auth/login")
def login(payload: LoginRequest) -> dict:
    user = next((item for item in USERS.values() if item["email"] == payload.email), None)
    if not user or user["password_hash"] != hash_password(payload.password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    token = issue_token(user["id"])
    time.sleep(0.01)
    return {"access_token": token, "token_type": "bearer", "user_id": user["id"]}


@app.get("/users/me")
def me(current_user: Annotated[dict, Depends(get_current_user)]) -> dict:
    return {
        "id": current_user["id"],
        "email": current_user["email"],
        "name": current_user["name"],
        "role": current_user["role"],
        "is_active": current_user["is_active"],
    }


@app.get("/orders")
def list_orders(current_user: Annotated[dict, Depends(get_current_user)]) -> dict:
    user_orders = [item for item in ORDERS if item["user_id"] == current_user["id"]]
    return {"items": user_orders, "total": len(user_orders)}


@app.post("/orders", status_code=status.HTTP_201_CREATED)
def create_order(
    payload: OrderCreateRequest,
    current_user: Annotated[dict, Depends(get_current_user)],
) -> dict:
    global NEXT_ORDER_ID
    total = sum(item.quantity * item.price for item in payload.items)
    order = {
        "id": NEXT_ORDER_ID,
        "user_id": current_user["id"],
        "status": "created",
        "total": total,
        "items": [item.model_dump() for item in payload.items],
    }
    ORDERS.append(order)
    NEXT_ORDER_ID += 1
    time.sleep(0.02)
    return order
