from datetime import datetime
from pydantic import BaseModel


class ReportResponse(BaseModel):
    report_id: int
    job_id: int
    job_title: str
    file_path: str
    generated_date: datetime

    class Config:
        from_attributes = True