from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, require_candidate
from app.models.resume import Resume
from app.models.user import User
from app.utils.file_handler import save_upload_file
from app.ai.resume_processor.extractor import extract_resume_text

router = APIRouter(prefix="/api/resume", tags=["Resume"])


@router.post("/upload", status_code=201)
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_candidate),
):
    file_info = await save_upload_file(file)

    try:
        extracted_text = extract_resume_text(file_info["file_path"])
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Could not process resume: {str(e)}")

    # Replace existing resume if candidate re-uploads
    existing = db.query(Resume).filter(Resume.user_id == current_user.user_id).first()
    if existing:
        existing.file_path = file_info["file_path"]
        existing.original_name = file_info["original_name"]
        existing.extracted_text = extracted_text
        db.commit()
        db.refresh(existing)
        resume = existing
    else:
        resume = Resume(
            user_id=current_user.user_id,
            file_path=file_info["file_path"],
            original_name=file_info["original_name"],
            extracted_text=extracted_text,
        )
        db.add(resume)
        db.commit()
        db.refresh(resume)

    return {
        "resume_id": resume.resume_id,
        "original_name": resume.original_name,
        "upload_date": resume.upload_date,
        "message": "Resume uploaded and processed successfully",
    }

@router.get("/my")
def get_my_resume(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_candidate),
):
    resume = db.query(Resume).filter(Resume.user_id == current_user.user_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="No resume uploaded yet")

    return {
        "resume_id": resume.resume_id,
        "user_id": resume.user_id,
        "original_name": resume.original_name,
        "upload_date": resume.upload_date,
        "text_preview": (resume.extracted_text[:500] + "...") if resume.extracted_text else "",
    }
@router.get("/{resume_id}")
def get_resume(
    resume_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume = db.query(Resume).filter(Resume.resume_id == resume_id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")

    # Candidates can only view their own resume
    if current_user.role == "candidate" and resume.user_id != current_user.user_id:
        raise HTTPException(status_code=403, detail="Access denied")

    return {
        "resume_id": resume.resume_id,
        "user_id": resume.user_id,
        "original_name": resume.original_name,
        "upload_date": resume.upload_date,
        "text_preview": (resume.extracted_text[:500] + "...") if resume.extracted_text else "",
    }
