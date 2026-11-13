
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr
from datetime import datetime, timezone, timedelta
import hashlib
import secrets
import hmac
import jwt
import os

from dotenv import load_dotenv
load_dotenv()

from models.user_model import get_user_by_email, create_user

router = APIRouter()


class RegisterRequest(BaseModel):
    first_name: str
    second_name: str
    email: str
    country: str
    country_code: str
    phone: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


def verify_password(password, salt, stored_hash):
    new_hash = hashlib.scrypt(
        password.encode("utf-8"),
        salt=bytes.fromhex(salt),
        n=16384,
        r=8,
        p=1
    )

    return hmac.compare_digest(new_hash.hex(), stored_hash)


def hash_password(password):
    salt = secrets.token_bytes(16)

    hashed = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt,
        n=16384,
        r=8,
        p=1
    )

    return salt.hex(), hashed.hex()


@router.post("/login")
def login_user(user: LoginRequest):

    existing_user = get_user_by_email(user.email.lower())

    if not existing_user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    is_valid = verify_password(
        user.password,
        existing_user["password_salt"],
        existing_user["password_hash"]
    )

    if not is_valid:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    secret_key = os.getenv("JWT_SECRET")

    if not secret_key or secret_key == "your_long_random_secret_key":
        raise HTTPException(
            status_code=500,
            detail="JWT secret is not configured"
        )

    token = jwt.encode(
        {
            "sub": str(existing_user["_id"]),
            "exp": datetime.now(timezone.utc) + timedelta(hours=1)
        },
        secret_key,
        algorithm="HS256"
    )

    return {
    "message": "Login successful!",
    "access_token": token,
    "token_type": "bearer",
    "user": {
        "full_name": existing_user.get("full_name", ""),
        "email": existing_user.get("email", "")
    }
}


@router.post("/register", status_code=201)
def register_user(user: RegisterRequest):

    if len(user.password) < 8:
        raise HTTPException(
            status_code=400,
            detail="Password must be at least 8 characters"
        )

    if not user.first_name.strip() or not user.second_name.strip():
        raise HTTPException(
            status_code=400,
            detail="Please enter your full name"
        )

    if "@" not in user.email or "." not in user.email:
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid email"
        )

    if not user.phone.strip():
        raise HTTPException(
            status_code=400,
            detail="Please enter your phone number"
        )

    if get_user_by_email(user.email.lower()):
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    salt, password_hash = hash_password(user.password)

    full_name = user.first_name.strip() + " " + user.second_name.strip()

    user_data = {
        "first_name": user.first_name.strip(),
        "second_name": user.second_name.strip(),
        "full_name": full_name,
        "username": user.email.split("@")[0],
        "email": user.email.lower(),
        "country": user.country,
        "country_code": user.country_code,
        "phone": user.phone,
        "password_salt": salt,
        "password_hash": password_hash,
        "created_at": datetime.now(timezone.utc)
    }

    user_id = create_user(user_data)

    return {
        "message": "Account created successfully!",
        "user_id": user_id
    }
