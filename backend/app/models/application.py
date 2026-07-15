"""
models/application.py — Application Database Model
"""
from sqlalchemy import Column, Integer, DECIMAL, Enum, TIMESTAMP, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class Application(Base):
    __tablename__ = "applications"

    application_id   = Column(Integer, primary_key=True, index=True, autoincrement=True)
    candidate_id     = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    job_id           = Column(Integer, ForeignKey("jobs.job_id", ondelete="CASCADE"), nullable=False)
    resume_id        = Column(Integer, ForeignKey("resumes.resume_id", ondelete="CASCADE"), nullable=False)
    match_score      = Column(DECIMAL(5, 2), default=0.00)
    skills_score     = Column(DECIMAL(5, 2), default=0.00)
    experience_score = Column(DECIMAL(5, 2), default=0.00)
    education_score  = Column(DECIMAL(5, 2), default=0.00)
    keyword_score    = Column(DECIMAL(5, 2), default=0.00)
    status           = Column(Enum("pending", "shortlisted", "rejected"), default="pending")
    applied_at       = Column(TIMESTAMP, server_default=func.now())

    # Relationships
    candidate = relationship("User", back_populates="applications")
    job       = relationship("Job", back_populates="applications")
    resume    = relationship("Resume", back_populates="applications")

    def __repr__(self):
        return f"<Application id={self.application_id} score={self.match_score}>"
