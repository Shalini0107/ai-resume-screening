"""
ai/resume_processor/parser.py — Resume Text Cleaning & NLP Preprocessing
--------------------------------------------------------------------------
Cleans raw resume text for NLP processing.
Steps: lowercase → remove noise → tokenize → remove stopwords → lemmatize
"""

import re
import nltk
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize
from nltk.stem import WordNetLemmatizer

# Download required NLTK data (only needed once)
def download_nltk_data():
    packages = ["punkt", "stopwords", "wordnet", "averaged_perceptron_tagger"]
    for pkg in packages:
        try:
            nltk.download(pkg, quiet=True)
        except Exception:
            pass

download_nltk_data()

lemmatizer = WordNetLemmatizer()
stop_words = set(stopwords.words("english"))


def clean_text(text: str) -> str:
    """
    Step 1: Basic text cleaning.
    - Convert to lowercase
    - Remove email addresses, URLs, phone numbers
    - Remove special characters (keep only letters and spaces)
    """
    text = text.lower()
    text = re.sub(r'\S+@\S+', '', text)          # Remove emails
    text = re.sub(r'http\S+|www\S+', '', text)   # Remove URLs
    text = re.sub(r'\+?\d[\d\s\-\(\)]{8,}', '', text)  # Remove phone numbers
    text = re.sub(r'[^a-zA-Z\s\+\#]', ' ', text) # Keep letters, +, # (for C++, C#)
    text = re.sub(r'\s+', ' ', text).strip()      # Remove extra spaces
    return text


def tokenize_and_lemmatize(text: str) -> list:
    """
    Step 2: Split text into words, remove stop words, and lemmatize.

    Example:
      Input:  "developing scalable applications using python frameworks"
      Tokens: ["developing", "scalable", "applications", "python", "frameworks"]
      After lemmatize: ["develop", "scalable", "application", "python", "framework"]
    """
    tokens = word_tokenize(text)
    processed = []
    for token in tokens:
        if token not in stop_words and len(token) > 1:
            lemma = lemmatizer.lemmatize(token)
            processed.append(lemma)
    return processed


def normalize_skills(text: str) -> str:
    """
    Step 3: Normalize common skill name variations.
    Maps abbreviations and variants to standard names.
    """
    skill_map = {
        r'\bjs\b': 'javascript',
        r'\breactjs\b': 'react',
        r'\breact\.js\b': 'react',
        r'\bnodejs\b': 'node',
        r'\bnode\.js\b': 'node',
        r'\bpython3\b': 'python',
        r'\bpy\b': 'python',
        r'\bml\b': 'machine learning',
        r'\bai\b': 'artificial intelligence',
        r'\bnlp\b': 'natural language processing',
        r'\bdb\b': 'database',
        r'\brest api\b': 'rest',
        r'\brestful\b': 'rest',
        r'\bc\+\+': 'cpp',
        r'\bc#': 'csharp',
    }
    for pattern, replacement in skill_map.items():
        text = re.sub(pattern, replacement, text, flags=re.IGNORECASE)
    return text


def preprocess_resume(raw_text: str) -> dict:
    """
    Full preprocessing pipeline for a resume.
    Returns both the cleaned text and processed tokens.
    """
    # Step 1: Normalize skill names
    normalized = normalize_skills(raw_text)

    # Step 2: Clean text
    cleaned = clean_text(normalized)

    # Step 3: Tokenize and lemmatize
    tokens = tokenize_and_lemmatize(cleaned)

    return {
        "raw_text": raw_text,
        "cleaned_text": cleaned,
        "tokens": tokens,
        "processed_text": " ".join(tokens)
    }
