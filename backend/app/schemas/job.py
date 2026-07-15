from pydantic import BaseModel, field_validator
from typing import Optional
from datetime import datetime


class JobCreateRequest(BaseModel):
    title: str
    description: str
    required_skills: Optional[str] = None
    experience_req: Optional[str] = None

    @field_validator("title")
    @classmethod
    def title_not_empty(cls, v):
        if not v.strip():
            raise ValueError("Job title cannot be empty")
        return v.strip()

    @field_validator("description")
    @classmethod
    def description_min_length(cls, v):
        if len(v.strip()) < 20:
            raise ValueError("Job description must be at least 20 characters")
        return v.strip()


class JobResponse(BaseModel):
    job_id: int
    recruiter_id: int
    title: str
    description: str
    required_skills: Optional[str]
    experience_req: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class JobListResponse(BaseModel):
    jobs: list[JobResponse]
    total: int
