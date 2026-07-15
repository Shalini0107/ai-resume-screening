"""
models/report.py — Report Database Model
"""
from sqlalchemy import Column, Integer, String, TIMESTAMP, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class Report(Base):
    __tablename__ = "reports"

    report_id      = Column(Integer, primary_key=True, index=True, autoincrement=True)
    recruiter_id   = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    job_id         = Column(Integer, ForeignKey("jobs.job_id", ondelete="CASCADE"), nullable=False)
    file_path      = Column(String(255))
    generated_date = Column(TIMESTAMP, server_default=func.now())

    # Relationships
    recruiter = relationship("User", back_populates="reports")
    job       = relationship("Job", back_populates="reports")

    def __repr__(self):
        return f"<Report id={self.report_id} job_id={self.job_id}>"
