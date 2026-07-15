"""
seed_data.py
Seeds the AI Resume Screening & Job Match System with realistic data
by calling the real backend API (register -> login -> upload resume / post job).

Run from: D:\\ai-resume-screening\\backend  (or anywhere, using the paths below)
Requires: pip install requests pandas
"""

import os
import time
import random
import requests
import pandas as pd

# ─── CONFIG — EDIT THESE PATHS TO MATCH YOUR MACHINE ────────────────
BASE_URL = "http://localhost:8000"
RESUME_CSV = r"D:\ai-resume-screening\backend\datasets\Resume\Resume.csv"
JOB_CSV = r"D:\ai-resume-screening\backend\datasets\job_descriptions.csv"
RESUME_PDF_ROOT = r"D:\ai-resume-screening\backend\datasets\data\data"

NUM_IT_RESUMES = 30
NUM_OTHER_RESUMES = 8
NUM_JOBS = 15

RECRUITER_EMAIL = "recruiter.seed@example.com"
RECRUITER_PASSWORD = "Recruiter123"
RECRUITER_NAME = "Seed Recruiter"

CANDIDATE_PASSWORD = "Candidate123"

JOB_TITLE_KEYWORDS = [
    "python", "full stack", "full-stack", "react", "frontend", "front-end",
    "backend", "back-end", "software developer", "software engineer",
    "web developer", "java developer",
]

# ─── STEP 1: SELECT RESUMES ──────────────────────────────────────────
def select_resumes():
    df = pd.read_csv(RESUME_CSV)

    it_rows = df[df["Category"] == "INFORMATION-TECHNOLOGY"]
    other_rows = df[df["Category"] != "INFORMATION-TECHNOLOGY"]

    it_sample = it_rows.sample(n=min(NUM_IT_RESUMES, len(it_rows)), random_state=42)
    other_sample = other_rows.sample(n=min(NUM_OTHER_RESUMES, len(other_rows)), random_state=42)

    selected = pd.concat([it_sample, other_sample]).reset_index(drop=True)
    print(f"Selected {len(selected)} resumes "
          f"({len(it_sample)} IT, {len(other_sample)} other categories)")
    return selected


def resume_pdf_path(row):
    return os.path.join(RESUME_PDF_ROOT, row["Category"], f"{row['ID']}.pdf")


# ─── STEP 2: SELECT JOBS (stream the large CSV in chunks) ───────────
def select_jobs():
    matches = []
    chunk_iter = pd.read_csv(JOB_CSV, chunksize=20000)

    for chunk in chunk_iter:
        title_lower = chunk["Job Title"].astype(str).str.lower()
        mask = title_lower.apply(
            lambda t: any(kw in t for kw in JOB_TITLE_KEYWORDS)
        )
        found = chunk[mask]
        if not found.empty:
            matches.append(found)

        total_found = sum(len(m) for m in matches)
        if total_found >= NUM_JOBS:
            break

    if not matches:
        raise RuntimeError("No matching job titles found — check JOB_TITLE_KEYWORDS")

    all_matches = pd.concat(matches).reset_index(drop=True)
    selected = all_matches.head(NUM_JOBS)
    print(f"Selected {len(selected)} jobs matching keywords: {JOB_TITLE_KEYWORDS}")
    return selected


# ─── STEP 3: API HELPERS ─────────────────────────────────────────────
def register(name, email, password, role):
    resp = requests.post(f"{BASE_URL}/api/auth/register", json={
        "name": name, "email": email, "password": password, "role": role
    })
    if resp.status_code == 201:
        return True
    if resp.status_code == 400 and "already exists" in resp.text:
        return True  # already registered from a previous run — fine
    print(f"  ! register failed for {email}: {resp.status_code} {resp.text}")
    return False


def login(email, password):
    resp = requests.post(f"{BASE_URL}/api/auth/login", json={
        "email": email, "password": password
    })
    if resp.status_code != 200:
        print(f"  ! login failed for {email}: {resp.status_code} {resp.text}")
        return None
    return resp.json()["access_token"]


def upload_resume(token, pdf_path):
    if not os.path.exists(pdf_path):
        print(f"  ! PDF not found: {pdf_path}")
        return False
    with open(pdf_path, "rb") as f:
        resp = requests.post(
            f"{BASE_URL}/api/resume/upload",
            headers={"Authorization": f"Bearer {token}"},
            files={"file": (os.path.basename(pdf_path), f, "application/pdf")},
        )
    if resp.status_code != 201:
        print(f"  ! upload failed for {pdf_path}: {resp.status_code} {resp.text}")
        return False
    return True


def post_job(token, title, description, skills, experience):
    description = str(description).strip()
    if len(description) < 20:
        description = (description + " " + str(title)).strip()  # pad to satisfy min length

    resp = requests.post(
        f"{BASE_URL}/api/jobs/",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "title": str(title).strip(),
            "description": description,
            "required_skills": str(skills) if pd.notna(skills) else None,
            "experience_req": str(experience) if pd.notna(experience) else None,
        },
    )
    if resp.status_code != 201:
        print(f"  ! job post failed for '{title}': {resp.status_code} {resp.text}")
        return False
    return True


# ─── STEP 4: SEED CANDIDATES ─────────────────────────────────────────
def seed_candidates(resumes_df):
    print("\n--- Seeding candidates ---")
    success = 0
    for i, row in resumes_df.iterrows():
        email = f"candidate{i+1}.seed@example.com"
        name = f"Candidate {i+1} ({row['Category'].title()})"

        if not register(name, email, CANDIDATE_PASSWORD, "candidate"):
            continue
        token = login(email, CANDIDATE_PASSWORD)
        if not token:
            continue

        pdf_path = resume_pdf_path(row)
        if upload_resume(token, pdf_path):
            success += 1
            print(f"  [{success}] {email} <- {os.path.basename(pdf_path)}")

        time.sleep(0.1)  # be gentle on the local server

    print(f"Candidates seeded: {success}/{len(resumes_df)}")


# ─── STEP 5: SEED JOBS ────────────────────────────────────────────────
def seed_jobs(jobs_df):
    print("\n--- Seeding recruiter + jobs ---")
    register(RECRUITER_NAME, RECRUITER_EMAIL, RECRUITER_PASSWORD, "recruiter")
    token = login(RECRUITER_EMAIL, RECRUITER_PASSWORD)
    if not token:
        print("Could not log in recruiter — aborting job seeding.")
        return

    success = 0
    for i, row in jobs_df.iterrows():
        if post_job(token, row["Job Title"], row["Job Description"],
                     row.get("skills"), row.get("Experience")):
            success += 1
            print(f"  [{success}] Posted: {row['Job Title']}")
        time.sleep(0.1)

    print(f"Jobs seeded: {success}/{len(jobs_df)}")


# ─── MAIN ─────────────────────────────────────────────────────────────
if __name__ == "__main__":
    print("=== AI Resume Screening — Data Seeding ===\n")

    resumes_df = select_resumes()
    jobs_df = select_jobs()

    seed_candidates(resumes_df)
    seed_jobs(jobs_df)

    print("\nDone. Check your MySQL tables or the frontend dashboard to verify.")