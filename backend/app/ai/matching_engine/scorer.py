import re
from typing import Dict, List

from app.ai.matching_engine.tfidf_matcher import compute_tfidf_similarity, compute_skills_overlap
from app.ai.resume_processor.skill_extractor import (
    extract_all_skills_flat,
    extract_experience_years,
    extract_education,
)

# Scoring weights (must sum to 1.0)
WEIGHTS = {
    "skills": 0.40,
    "experience": 0.30,
    "education": 0.20,
    "keyword": 0.10,
}


def parse_job_skills(skills_str: str, job_description: str = "") -> List[str]:
    """
    Extract the job's required skills using the same curated skill vocabulary
    used for resumes, so both sides are atomic and directly comparable.

    Some seeded jobs have a clean comma list in required_skills (e.g.
    "python,react,mysql"), others have a full prose paragraph pasted in raw.
    Naively splitting on commas produced garbage multi-word "skills" for the
    prose case, which could never overlap with a candidate's resume skills.
    Running both required_skills and the description through the curated
    matcher fixes this for every job, regardless of how required_skills was
    originally formatted.
    """
    combined_text = f"{skills_str or ''} {job_description or ''}"
    return extract_all_skills_flat(combined_text)


def score_experience(candidate_years: float, requirement: str) -> float:
    if not requirement:
        return 0.7

    req_lower = requirement.lower()

    if "fresher" in req_lower or req_lower.startswith("0"):
        req_min, req_max = 0, 1
    else:
        numbers = [float(n) for n in re.findall(r"\d+\.?\d*", requirement)]
        if not numbers:
            return 0.7
        req_min = numbers[0]
        req_max = numbers[-1] if len(numbers) > 1 else numbers[0] + 2

    if candidate_years >= req_min:
        return 1.0
    if candidate_years > 0 and req_min > 0:
        return round(candidate_years / req_min, 4)
    return 0.3 if req_min == 0 else 0.1


def score_education(candidate_edu_score: int, job_description: str) -> float:
    job_lower = job_description.lower()

    if any(w in job_lower for w in ["phd", "doctorate"]):
        required = 5
    elif any(w in job_lower for w in ["master", "mca", "mtech", "mba"]):
        required = 4
    elif any(w in job_lower for w in ["bachelor", "btech", "bca", "degree", "graduate"]):
        required = 3
    elif "diploma" in job_lower:
        required = 2
    else:
        required = 3  # assume bachelor's if not specified

    if candidate_edu_score >= required:
        return 1.0
    if candidate_edu_score > 0:
        return round(candidate_edu_score / required, 4)
    return 0.3


def calculate_match_score(
    resume_text: str,
    job_description: str,
    required_skills_str: str = "",
    required_experience: str = "",
) -> Dict:
    resume_skills = extract_all_skills_flat(resume_text)
    resume_exp = extract_experience_years(resume_text)
    resume_edu = extract_education(resume_text)

    job_skills = parse_job_skills(required_skills_str, job_description)

    skills_score = compute_skills_overlap(resume_skills, job_skills)
    experience_score = score_experience(resume_exp, required_experience)
    education_score = score_education(resume_edu["education_score"], job_description)
    keyword_score = compute_tfidf_similarity(resume_text, job_description)

    overall = (
        skills_score     * WEIGHTS["skills"] +
        experience_score * WEIGHTS["experience"] +
        education_score  * WEIGHTS["education"] +
        keyword_score    * WEIGHTS["keyword"]
    ) * 100

    return {
        "overall_score":     round(min(overall, 100.0), 2),
        "skills_score":      round(skills_score * 100, 2),
        "experience_score":  round(experience_score * 100, 2),
        "education_score":   round(education_score * 100, 2),
        "keyword_score":     round(keyword_score * 100, 2),
        "resume_skills":     resume_skills,
        "resume_exp_years":  resume_exp,
        "resume_education":  resume_edu["detected_degree"],
        "matched_skills":    list(set(resume_skills) & set(job_skills)),
        "missing_skills":    list(set(job_skills) - set(resume_skills)),
    }