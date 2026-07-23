import os
import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.core.database import Base, engine, test_connection
from app.api.routes import auth, jobs, resume, matching, applications, reports
import app.models  # noqa: F401

logger = logging.getLogger(__name__)

# Create DB tables on startup (use Alembic for production migrations)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="AI-powered recruitment and resume screening platform",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL,
        "http://localhost:5173",
        "https://hh-workstation.taild5e52e.ts.net",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs(settings.REPORTS_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.include_router(auth.router)
app.include_router(jobs.router)
app.include_router(resume.router)
app.include_router(matching.router)
app.include_router(applications.router)
app.include_router(reports.router)

@app.get("/", tags=["Health"])
def health_check():
    return {
        "status": "ok",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
    }


@app.on_event("startup")
def on_startup():
    logging.basicConfig(level=logging.INFO)
    logger.info(f"Starting {settings.APP_NAME} v{settings.APP_VERSION}")

    if test_connection():
        logger.info("Database connection established")
        print(f"\n{settings.APP_NAME} v{settings.APP_VERSION} is running")
        print(f"API Docs: http://{settings.HOST}:{settings.PORT}/docs\n")
    else:
        logger.error("Database connection failed — check .env configuration")