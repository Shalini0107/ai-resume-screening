"""
models/user.py — User Database Model
--------------------------------------
Defines the 'users' table structure using SQLAlchemy ORM.
Think of this as a Python class that maps directly to a MySQL table.
"""

from sqlalchemy import Column, Integer, String, Enum, TIMESTAMP
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class User(Base):
    """
    Maps to the 'users' table in MySQL.

    Columns:
        user_id   — Auto-generated unique ID (Primary Key)
        name      — Full name of the user
        email     — Email address (must be unique)
        password  — bcrypt hashed password (never store plain text!)
        role      — Either 'recruiter' or 'candidate'
        created_at — When the account was created (auto-set)
    """

    __tablename__ = "users"

    user_id    = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name       = Column(String(100), nullable=False)
    email      = Column(String(150), unique=True, index=True, nullable=False)
    password   = Column(String(255), nullable=False)
    role       = Column(Enum("recruiter", "candidate"), nullable=False)
    created_at = Column(TIMESTAMP, server_default=func.now())

    # ─── Relationships ────────────────────────────────────────
    # These allow us to do: user.resumes, user.jobs, user.applications
    resumes      = relationship("Resume", back_populates="user", cascade="all, delete")
    jobs         = relationship("Job", back_populates="recruiter", cascade="all, delete")
    applications = relationship("Application", back_populates="candidate", cascade="all, delete")
    reports      = relationship("Report", back_populates="recruiter", cascade="all, delete")

    def __repr__(self):
        return f"<User id={self.user_id} name='{self.name}' role='{self.role}'>"
