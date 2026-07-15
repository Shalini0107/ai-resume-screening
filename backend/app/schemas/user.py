"""
schemas/user.py — Pydantic Schemas for User
----------------------------------------------
Schemas define what data looks like going INTO and OUT OF the API.
They are separate from models (which define database structure).

Think of it this way:
  Model  = how data is stored in MySQL
  Schema = how data looks in API request/response
"""

from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional
from datetime import datetime
from enum import Enum


class UserRole(str, Enum):
    recruiter = "recruiter"
    candidate = "candidate"


# ─── Request Schemas (data coming IN) ───────────────────────

class UserRegisterRequest(BaseModel):
    """Schema for POST /api/auth/register"""
    name: str
    email: EmailStr
    password: str
    role: UserRole

    @field_validator("name")
    @classmethod
    def name_must_not_be_empty(cls, v):
        if not v.strip():
            raise ValueError("Name cannot be empty")
        return v.strip()

    @field_validator("password")
    @classmethod
    def password_must_be_strong(cls, v):
        if len(v) < 6:
            raise ValueError("Password must be at least 6 characters")
        return v


class UserLoginRequest(BaseModel):
    """Schema for POST /api/auth/login"""
    email: EmailStr
    password: str


class UpdateProfileRequest(BaseModel):
    """Schema for PUT /api/auth/me"""
    name: str

    @field_validator("name")
    @classmethod
    def name_must_not_be_empty(cls, v):
        if not v.strip():
            raise ValueError("Name cannot be empty")
        return v.strip()


class ChangePasswordRequest(BaseModel):
    """Schema for PUT /api/auth/change-password"""
    current_password: str
    new_password: str

    @field_validator("new_password")
    @classmethod
    def password_must_be_strong(cls, v):
        if len(v) < 6:
            raise ValueError("Password must be at least 6 characters")
        return v


# ─── Response Schemas (data going OUT) ──────────────────────

class UserResponse(BaseModel):
    """Safe user data to return in API responses (no password!)"""
    user_id: int
    name: str
    email: str
    role: str
    created_at: datetime

    class Config:
        from_attributes = True  # Allows reading from SQLAlchemy model objects


class TokenResponse(BaseModel):
    """Response after successful login"""
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
