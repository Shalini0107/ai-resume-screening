import sys
import os

# Make sure we can import the app package regardless of where this is run from
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.core.database import SessionLocal, test_connection
from app.models.user import User
from app.models.job import Job
from app.models.resume import Resume
from app.models.application import Application

SEED_RECRUITER_EMAIL = "recruiter.seed@example.com"


def is_seed_candidate(email: str) -> bool:
    return email.endswith(".seed@example.com") and email.startswith("candidate")


def is_seed_recruiter(email: str) -> bool:
    return email == SEED_RECRUITER_EMAIL


def main():
    if not test_connection():
        print("Could not connect to the database. Check your .env DB settings.")
        return

    db = SessionLocal()
    try:
        all_users = db.query(User).all()
        candidates = [u for u in all_users if u.role == "candidate"]
        recruiters = [u for u in all_users if u.role == "recruiter"]

        junk_candidates = [u for u in candidates if not is_seed_candidate(u.email)]
        junk_recruiters = [u for u in recruiters if not is_seed_recruiter(u.email)]
        good_candidates = [u for u in candidates if is_seed_candidate(u.email)]
        good_recruiters = [u for u in recruiters if is_seed_recruiter(u.email)]

        # Find duplicate applications: same (candidate_id, job_id) pair more than once
        all_apps = db.query(Application).order_by(Application.applied_at.asc()).all()
        seen = {}
        duplicate_app_ids = []
        for a in all_apps:
            key = (a.candidate_id, a.job_id)
            if key in seen:
                # keep the newest (last one wins since we sorted asc), mark the older one as duplicate
                duplicate_app_ids.append(seen[key])
            seen[key] = a.application_id

        total_jobs = db.query(Job).count()
        total_resumes = db.query(Resume).count()

        print("=" * 60)
        print("DATABASE AUDIT REPORT")
        print("=" * 60)
        print(f"\nTotal users: {len(all_users)}")
        print(f"  Candidates: {len(candidates)}  ->  {len(good_candidates)} good (seed) / {len(junk_candidates)} junk")
        print(f"  Recruiters: {len(recruiters)}  ->  {len(good_recruiters)} good (seed) / {len(junk_recruiters)} junk")
        print(f"\nTotal jobs: {total_jobs}")
        print(f"Total resumes: {total_resumes}")
        print(f"Total applications: {len(all_apps)}")
        print(f"  Duplicate applications (same candidate+job, older copies): {len(duplicate_app_ids)}")

        if junk_candidates:
            print(f"\n--- Junk candidate accounts ({len(junk_candidates)}) ---")
            for u in junk_candidates:
                print(f"  id={u.user_id:<4} {u.email}")

        if junk_recruiters:
            print(f"\n--- Junk recruiter accounts ({len(junk_recruiters)}) ---")
            for u in junk_recruiters:
                print(f"  id={u.user_id:<4} {u.email}")

        if duplicate_app_ids:
            print(f"\n--- Duplicate applications to delete ({len(duplicate_app_ids)}) ---")
            for aid in duplicate_app_ids:
                print(f"  application_id={aid}")

        if not junk_candidates and not junk_recruiters and not duplicate_app_ids:
            print("\nNothing to clean up — your database only has the seed data. Nice.")
            return

        print("\n" + "=" * 60)
        print("PLANNED DELETIONS")
        print("=" * 60)
        print(f"  {len(junk_candidates) + len(junk_recruiters)} junk user account(s)")
        print("    -> deleting a user also deletes their resumes/jobs/applications")
        print("       (cascade delete is configured on the User model)")
        print(f"  {len(duplicate_app_ids)} duplicate application row(s)")
        print(f"\n  Untouched: {len(good_candidates)} seed candidates, "
              f"{len(good_recruiters)} seed recruiter(s), and all their data.")

        confirm = input("\nType 'yes' to proceed with deletion, anything else to cancel: ").strip().lower()
        if confirm != "yes":
            print("Cancelled. No changes made.")
            return

        # Delete duplicate applications first (independent of user deletion)
        if duplicate_app_ids:
            db.query(Application).filter(Application.application_id.in_(duplicate_app_ids)).delete(
                synchronize_session=False
            )

        # Delete junk users (cascades to their resumes/jobs/applications)
        junk_user_ids = [u.user_id for u in junk_candidates + junk_recruiters]
        if junk_user_ids:
            db.query(User).filter(User.user_id.in_(junk_user_ids)).delete(synchronize_session=False)

        db.commit()
        print("\nDone. Junk data removed, seed data preserved.")

    except Exception as e:
        db.rollback()
        print(f"\nError during cleanup, nothing was changed: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    main()