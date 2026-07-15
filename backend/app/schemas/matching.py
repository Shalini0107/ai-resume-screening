"""schemas/matching.py — Pydantic Schemas for Matching Results"""
from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class MatchRequest(BaseModel):
    resume_id: int
    job_id: int
    dry_run: bool = False

class MatchScoreResponse(BaseModel):
    application_id: int
    candidate_name: str
    job_title: str
    skills_score: float
    experience_score: float
    education_score: float
    keyword_score: float
    overall_score: float
    status: str

    class Config:
        from_attributes = True


class RankingResponse(BaseModel):
    job_id: int
    job_title: str
    total_applicants: int
    rankings: list[MatchScoreResponse]
