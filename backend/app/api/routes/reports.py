import csv
import os
import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.security import require_recruiter
from app.models.job import Job
from app.models.application import Application
from app.models.user import User
from app.models.report import Report
from app.schemas.report import ReportResponse

router = APIRouter(prefix="/api/reports", tags=["Reports"])


@router.get("/generate/{job_id}", response_model=ReportResponse)
def generate_report(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_recruiter),
):
    job = db.query(Job).filter(
        Job.job_id == job_id,
        Job.recruiter_id == current_user.user_id,
    ).first()

    if not job:
        raise HTTPException(status_code=404, detail="Job not found or access denied")

    applications = (
        db.query(Application)
        .filter(Application.job_id == job_id)
        .order_by(Application.match_score.desc())
        .all()
    )

    os.makedirs(settings.REPORTS_DIR, exist_ok=True)
    filename = f"{uuid.uuid4().hex}.csv"
    file_path = os.path.join(settings.REPORTS_DIR, filename)

    with open(file_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow([
            "Rank", "Candidate Name", "Email", "Overall Score",
            "Skills Score", "Experience Score", "Education Score",
            "Status", "Applied At",
        ])
        for rank, app in enumerate(applications, start=1):
            candidate = db.query(User).filter(User.user_id == app.candidate_id).first()
            writer.writerow([
                rank,
                candidate.name if candidate else "Unknown",
                candidate.email if candidate else "",
                float(app.match_score or 0),
                float(app.skills_score or 0),
                float(app.experience_score or 0),
                float(app.education_score or 0),
                app.status,
                app.applied_at,
            ])

    report = Report(
        recruiter_id=current_user.user_id,
        job_id=job_id,
        file_path=file_path.replace("\\", "/"),
    )
    db.add(report)
    db.commit()
    db.refresh(report)

    return {
        "report_id": report.report_id,
        "job_id": job_id,
        "job_title": job.title,
        "file_path": report.file_path,
        "generated_date": report.generated_date,
    }