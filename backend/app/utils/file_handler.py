import os
import uuid

from fastapi import HTTPException, UploadFile

from app.core.config import settings


def _validate_file(file: UploadFile) -> None:
    ext = os.path.splitext(file.filename)[1].lower().lstrip(".")
    if ext not in settings.ALLOWED_EXTENSIONS_LIST:
        raise HTTPException(
            status_code=400,
            detail=f"File type '.{ext}' is not supported. Accepted formats: PDF, DOCX.",
        )


def _unique_filename(original: str) -> str:
    ext = os.path.splitext(original)[1].lower()
    return f"{uuid.uuid4().hex}{ext}"


async def save_upload_file(file: UploadFile) -> dict:
    _validate_file(file)

    content = await file.read()
    if len(content) > settings.MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=400,
            detail=f"File size exceeds the {settings.MAX_FILE_SIZE_MB}MB limit.",
        )

    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    filename = _unique_filename(file.filename)
    file_path = os.path.join(settings.UPLOAD_DIR, filename)

    with open(file_path, "wb") as f:
        f.write(content)

    return {
        "file_path": file_path,
        "original_name": file.filename,
        "unique_name": filename,
        "size_bytes": len(content),
    }
