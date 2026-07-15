"""
models/job.py — Job Database Model
"""
from sqlalchemy import Column, Integer, String, Text, TIMESTAMP, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class Job(Base):
    __tablename__ = "jobs"

    job_id          = Column(Integer, primary_key=True, index=True, autoincrement=True)
    recruiter_id    = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    title           = Column(String(200), nullable=False)
    description     = Column(Text(length=4294967295), nullable=False)
    required_skills = Column(Text)   # Stored as comma-separated: "Python,React,MySQL"
    experience_req  = Column(String(100))
    created_at      = Column(TIMESTAMP, server_default=func.now())

    # Relationships
    recruiter    = relationship("User", back_populates="jobs")
    applications = relationship("Application", back_populates="job", cascade="all, delete")
    reports      = relationship("Report", back_populates="job", cascade="all, delete")

    def __repr__(self):
        return f"<Job id={self.job_id} title='{self.title}'>"
