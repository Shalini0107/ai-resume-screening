import re
from typing import List, Dict

# Skills grouped by category for matching against resume text
SKILLS_DATABASE = {
    "programming_languages": [
        "python", "javascript", "java", "c", "cpp", "csharp", "typescript",
        "php", "ruby", "go", "rust", "kotlin", "swift", "r", "scala",
    ],
    "frontend": [
        "react", "angular", "vue", "html", "css", "bootstrap", "tailwind",
        "jquery", "sass", "webpack", "redux", "nextjs",
    ],
    "backend": [
        "fastapi", "django", "flask", "express", "spring", "laravel",
        "nodejs", "rest", "graphql", "microservices",
    ],
    "database": [
        "mysql", "postgresql", "mongodb", "sqlite", "redis", "oracle",
        "dynamodb", "firebase", "elasticsearch",
    ],
    "ai_ml": [
        "machine learning", "deep learning", "natural language processing",
        "tensorflow", "pytorch", "keras", "scikit-learn", "nltk", "spacy",
        "pandas", "numpy", "nlp",
    ],
    "cloud_devops": [
        "aws", "azure", "gcp", "docker", "kubernetes", "jenkins",
        "ci/cd", "linux", "nginx", "terraform",
    ],
    "tools": [
        "git", "jira", "figma", "postman", "swagger", "jupyter",
        "tableau", "powerbi",
    ],
}

EDUCATION_LEVELS = {
    "phd": 5, "doctorate": 5,
    "master": 4, "mca": 4, "mba": 4, "mtech": 4, "msc": 4,
    "bachelor": 3, "btech": 3, "bca": 3, "bsc": 3, "be": 3, "ba": 3,
    "diploma": 2,
    "high school": 1, "12th": 1,
}


def extract_skills(text: str) -> Dict[str, List[str]]:
    text_lower = text.lower()
    found = {}

    for category, skills in SKILLS_DATABASE.items():
        matched = [
            skill for skill in skills
            if re.search(r"\b" + re.escape(skill) + r"\b", text_lower)
        ]
        if matched:
            found[category] = matched

    return found


def extract_all_skills_flat(text: str) -> List[str]:
    skills_by_category = extract_skills(text)
    all_skills = [skill for skills in skills_by_category.values() for skill in skills]
    return list(set(all_skills))


def extract_experience_years(text: str) -> float:
    text_lower = text.lower()

    if any(kw in text_lower for kw in ["fresher", "fresh graduate", "entry level"]):
        return 0.0

    patterns = [
        r"(\d+\.?\d*)\s*\+?\s*years?\s+(?:of\s+)?(?:experience|exp)",
        r"(\d+\.?\d*)\s*-\s*\d+\s*years?\s+(?:of\s+)?(?:experience|exp)",
        r"experience\s+of\s+(\d+\.?\d*)\s*years?",
        r"(\d+\.?\d*)\s*years?\s+(?:industry|work|professional)",
    ]

    max_years = 0.0
    for pattern in patterns:
        for match in re.findall(pattern, text_lower):
            try:
                years = float(match)
                if years < 50:
                    max_years = max(max_years, years)
            except ValueError:
                pass

    return max_years


def extract_education(text: str) -> Dict:
    text_lower = text.lower()
    highest_score = 0
    detected = "Not detected"

    for degree, score in EDUCATION_LEVELS.items():
        if degree in text_lower and score > highest_score:
            highest_score = score
            detected = degree.upper()

    return {
        "detected_degree": detected,
        "education_score": highest_score,
        "education_level_percent": min((highest_score / 5) * 100, 100),
    }


def extract_resume_info(text: str) -> Dict:
    skills_by_category = extract_skills(text)
    all_skills = extract_all_skills_flat(text)
    experience = extract_experience_years(text)
    education = extract_education(text)

    return {
        "skills_by_category": skills_by_category,
        "all_skills": all_skills,
        "skills_count": len(all_skills),
        "experience_years": experience,
        "education": education,
    }
