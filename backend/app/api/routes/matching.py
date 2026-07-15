from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, require_recruiter
from app.models.resume import Resume
from app.models.job import Job
from app.models.application import Application
from app.models.user import User
from app.ai.matching_engine.scorer import calculate_match_score
from app.schemas.matching import MatchRequest

router = APIRouter(prefix="/api/match", tags=["Matching"])


@router.post("/analyze")
def analyze_match(
    request: MatchRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume = db.query(Resume).filter(Resume.resume_id == request.resume_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")

    job = db.query(Job).filter(Job.job_id == request.job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    scores = calculate_match_score(
        resume_text=resume.extracted_text or "",
        job_description=job.description,
        required_skills_str=job.required_skills or "",
        required_experience=job.experience_req or "",
    )
    application_id = None
    if not request.dry_run:
        # Update existing application or create new one
        application = db.query(Application).filter(
            Application.candidate_id == resume.user_id,
            Application.job_id == request.job_id,
        ).first()

        if application:
            application.match_score = scores["overall_score"]
            application.skills_score = scores["skills_score"]
            application.experience_score = scores["experience_score"]
            application.education_score = scores["education_score"]
            application.keyword_score = scores["keyword_score"]
        else:
            application = Application(
                candidate_id=resume.user_id,
                job_id=request.job_id,
                resume_id=request.resume_id,
                match_score=scores["overall_score"],
                skills_score=scores["skills_score"],
                experience_score=scores["experience_score"],
                education_score=scores["education_score"],
                keyword_score=scores["keyword_score"],
                status="pending",
            )
            db.add(application)

        db.commit()
        db.refresh(application)
        application_id = application.application_id

    return {"application_id": application_id, "job_title": job.title, **scores}


@router.get("/ranking/{job_id}")
def get_ranking(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_recruiter),
):
    job = db.query(Job).filter(Job.job_id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    applications = (
        db.query(Application)
        .filter(Application.job_id == job_id)
        .order_by(Application.match_score.desc())
        .all()
    )

    rankings = []
    for rank, app in enumerate(applications, start=1):
        candidate = db.query(User).filter(User.user_id == app.candidate_id).first()
        rankings.append({
            "rank": rank,
            "application_id": app.application_id,
            "candidate_name": candidate.name if candidate else "Unknown",
            "candidate_email": candidate.email if candidate else "",
            "overall_score": float(app.match_score or 0),
            "skills_score": float(app.skills_score or 0),
            "experience_score": float(app.experience_score or 0),
            "education_score": float(app.education_score or 0),
            "status": app.status,
            "applied_at": app.applied_at,
        })

    return {
        "job_id": job_id,
        "job_title": job.title,
        "total_applicants": len(rankings),
        "rankings": rankings,
    }
