from typing import List

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


def compute_tfidf_similarity(text1: str, text2: str) -> float:
    """
    Compute cosine similarity between two text documents using TF-IDF vectors.
    Returns a float between 0.0 (no match) and 1.0 (identical content).
    """
    if not text1.strip() or not text2.strip():
        return 0.0

    try:
        vectorizer = TfidfVectorizer(
            ngram_range=(1, 2),
            max_features=5000,
            stop_words="english",
            min_df=1,
        )
        matrix = vectorizer.fit_transform([text1, text2])
        score = float(cosine_similarity(matrix[0:1], matrix[1:2])[0][0])
        return round(min(score, 1.0), 4)
    except Exception as e:
        print(f"TF-IDF error: {e}")
        return 0.0


def compute_skills_overlap(resume_skills: List[str], job_skills: List[str]) -> float:
    """
    Calculate what fraction of the job's required skills the candidate has.
    """
    if not job_skills:
        return 0.5  # neutral score when no skills are specified

    if not resume_skills:
        return 0.0

    resume_set = {s.lower() for s in resume_skills}
    job_set = {s.lower() for s in job_skills}
    matched = resume_set & job_set

    return round(len(matched) / len(job_set), 4)
