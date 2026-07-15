-- ─────────────────────────────────────────────────────────────
-- AI Resume Screening System — MySQL Database Schema
-- Run this file once to set up your database:
--   mysql -u root -p < database/schema.sql
-- ─────────────────────────────────────────────────────────────

CREATE DATABASE IF NOT EXISTS ai_resume_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ai_resume_db;

-- Users Table (Recruiter + Candidate)
CREATE TABLE IF NOT EXISTS users (
    user_id    INT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    email      VARCHAR(150) UNIQUE NOT NULL,
    password   VARCHAR(255) NOT NULL,
    role       ENUM('recruiter', 'candidate') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Resumes Table
CREATE TABLE IF NOT EXISTS resumes (
    resume_id      INT AUTO_INCREMENT PRIMARY KEY,
    user_id        INT NOT NULL,
    file_path      VARCHAR(255) NOT NULL,
    original_name  VARCHAR(255) NOT NULL,
    extracted_text LONGTEXT,
    upload_date    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Jobs Table
CREATE TABLE IF NOT EXISTS jobs (
    job_id          INT AUTO_INCREMENT PRIMARY KEY,
    recruiter_id    INT NOT NULL,
    title           VARCHAR(200) NOT NULL,
    description     LONGTEXT NOT NULL,
    required_skills TEXT,
    experience_req  VARCHAR(100),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (recruiter_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Applications Table (links candidates to jobs with AI scores)
CREATE TABLE IF NOT EXISTS applications (
    application_id   INT AUTO_INCREMENT PRIMARY KEY,
    candidate_id     INT NOT NULL,
    job_id           INT NOT NULL,
    resume_id        INT NOT NULL,
    match_score      DECIMAL(5,2) DEFAULT 0.00,
    skills_score     DECIMAL(5,2) DEFAULT 0.00,
    experience_score DECIMAL(5,2) DEFAULT 0.00,
    education_score  DECIMAL(5,2) DEFAULT 0.00,
    keyword_score    DECIMAL(5,2) DEFAULT 0.00,
    status           ENUM('pending','shortlisted','rejected') DEFAULT 'pending',
    applied_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (candidate_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (job_id)       REFERENCES jobs(job_id) ON DELETE CASCADE,
    FOREIGN KEY (resume_id)    REFERENCES resumes(resume_id) ON DELETE CASCADE
);

-- Reports Table
CREATE TABLE IF NOT EXISTS reports (
    report_id      INT AUTO_INCREMENT PRIMARY KEY,
    recruiter_id   INT NOT NULL,
    job_id         INT NOT NULL,
    file_path      VARCHAR(255),
    generated_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (recruiter_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (job_id)       REFERENCES jobs(job_id) ON DELETE CASCADE
);

SELECT 'Database schema created successfully!' AS status;
