# AI Resume Screening & Job Match System

An AI-powered full-stack recruitment platform built with React.js, Python FastAPI, MySQL, and NLP.

## Quick Start

### 1. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python -m spacy download en_core_web_sm
python -m nltk.downloader punkt stopwords wordnet
cp .env.example .env            # Edit .env with your MySQL credentials
uvicorn app.main:app --reload
```

### 2. Database Setup
```bash
mysql -u root -p < database/schema.sql
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm start
```

## API Documentation
Visit http://localhost:8000/docs after starting the backend.

## Tech Stack
- **Frontend:** React.js, Bootstrap
- **Backend:** Python, FastAPI
- **Database:** MySQL, SQLAlchemy
- **AI/NLP:** NLTK, scikit-learn, TF-IDF, Cosine Similarity
- **Auth:** JWT (python-jose), bcrypt
