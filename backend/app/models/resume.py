"""
models/resume.py — Resume Database Model
"""
from sqlalchemy import Column, Integer, String, Text, TIMESTAMP, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class Resume(Base):
    __tablename__ = "resumes"

    resume_id      = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id        = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    file_path      = Column(String(255), nullable=False)
    original_name  = Column(String(255), nullable=False)
    extracted_text = Column(Text(length=4294967295))  # LONGTEXT — stores full resume content
    upload_date    = Column(TIMESTAMP, server_default=func.now())

    # Relationships
    user         = relationship("User", back_populates="resumes")
    applications = relationship("Application", back_populates="resume", cascade="all, delete")

    def __repr__(self):
        return f"<Resume id={self.resume_id} user_id={self.user_id}>"
