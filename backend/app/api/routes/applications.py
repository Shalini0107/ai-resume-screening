"""api/routes/applications.py — Candidate's own application history"""
from enum import Enum

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import require_candidate, require_recruiter
from app.models.application import Application
from app.models.job import Job
from app.models.user import User

router = APIRouter(prefix="/api/applications", tags=["Applications"])


class ApplicationStatus(str, Enum):
    pending = "pending"
    shortlisted = "shortlisted"
    rejected = "rejected"


class StatusUpdateRequest(BaseModel):
    status: ApplicationStatus


@router.get("/my")
def get_my_applications(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_candidate),
):
    applications = (
        db.query(Application)
        .filter(Application.candidate_id == current_user.user_id)
        .all()
    )

    result = []
    for app in applications:
        job = db.query(Job).filter(Job.job_id == app.job_id).first()
        result.append({
            "application_id": app.application_id,
            "job_id": app.job_id,
            "job_title": job.title if job else "Unknown",
            "overall_score": float(app.match_score or 0),
            "status": app.status,
            "applied_at": app.applied_at,
        })

    return {"total": len(result), "applications": result}


@router.get("/recruiter")
def get_recruiter_applicants(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_recruiter),
):
    applications = (
        db.query(Application)
        .join(Job, Application.job_id == Job.job_id)
        .filter(Job.recruiter_id == current_user.user_id)
        .order_by(Application.match_score.desc())
        .all()
    )

    result = []
    for app in applications:
        job = db.query(Job).filter(Job.job_id == app.job_id).first()
        candidate = db.query(User).filter(User.user_id == app.candidate_id).first()
        result.append({
            "application_id": app.application_id,
            "job_id": app.job_id,
            "job_title": job.title if job else "Unknown",
            "candidate_name": candidate.name if candidate else "Unknown",
            "candidate_email": candidate.email if candidate else "",
            "overall_score": float(app.match_score or 0),
            "skills_score": float(app.skills_score or 0),
            "experience_score": float(app.experience_score or 0),
            "education_score": float(app.education_score or 0),
            "status": app.status,
            "applied_at": app.applied_at,
        })

    return {"total": len(result), "applicants": result}


@router.patch("/{application_id}/status")
def update_application_status(
    application_id: int,
    request: StatusUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_recruiter),
):
    application = (
        db.query(Application)
        .join(Job, Application.job_id == Job.job_id)
        .filter(
            Application.application_id == application_id,
            Job.recruiter_id == current_user.user_id,
        )
        .first()
    )

    if not application:
        raise HTTPException(status_code=404, detail="Application not found or access denied")

    application.status = request.status.value
    db.commit()
    db.refresh(application)

    return {
        "application_id": application.application_id,
        "job_id": application.job_id,
        "status": application.status,
    }


@router.delete("/{application_id}")
def withdraw_application(
    application_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_candidate),
):
    application = (
        db.query(Application)
        .filter(
            Application.application_id == application_id,
            Application.candidate_id == current_user.user_id,
        )
        .first()
    )

    if not application:
        raise HTTPException(status_code=404, detail="Application not found")

    if application.status != "pending":
        raise HTTPException(
            status_code=400,
            detail=f"Cannot withdraw an application with status '{application.status}'. Only pending applications can be withdrawn.",
        )

    db.delete(application)
    db.commit()

    return {"message": "Application withdrawn", "application_id": application_id}