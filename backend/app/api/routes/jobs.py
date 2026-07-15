from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, require_recruiter
from app.models.job import Job
from app.models.user import User
from app.schemas.job import JobCreateRequest, JobResponse, JobListResponse

router = APIRouter(prefix="/api/jobs", tags=["Jobs"])


@router.post("/", response_model=JobResponse, status_code=201)
def create_job(
    request: JobCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_recruiter),
):
    job = Job(
        recruiter_id=current_user.user_id,
        title=request.title.strip(),
        description=request.description.strip(),
        required_skills=request.required_skills,
        experience_req=request.experience_req,
    )
    db.add(job)
    db.commit()
    db.refresh(job)
    return job


@router.get("/", response_model=JobListResponse)
def list_jobs(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    jobs = (
        db.query(Job)
        .order_by(Job.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    total = db.query(Job).count()
    return {"jobs": jobs, "total": total}


@router.get("/{job_id}", response_model=JobResponse)
def get_job(job_id: int, db: Session = Depends(get_db)):
    job = db.query(Job).filter(Job.job_id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@router.put("/{job_id}", response_model=JobResponse)
def update_job(
    job_id: int,
    request: JobCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_recruiter),
):
    job = db.query(Job).filter(
        Job.job_id == job_id,
        Job.recruiter_id == current_user.user_id
    ).first()

    if not job:
        raise HTTPException(status_code=404, detail="Job not found or access denied")

    job.title = request.title.strip()
    job.description = request.description.strip()
    job.required_skills = request.required_skills
    job.experience_req = request.experience_req
    db.commit()
    db.refresh(job)
    return job


@router.delete("/{job_id}", status_code=204)
def delete_job(
    job_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_recruiter),
):
    job = db.query(Job).filter(
        Job.job_id == job_id,
        Job.recruiter_id == current_user.user_id
    ).first()

    if not job:
        raise HTTPException(status_code=404, detail="Job not found or access denied")

    db.delete(job)
    db.commit()
