# CVWise AI - AI Resume Reviewer

CVWise AI reviews a resume with a real AI model and returns a score out of 100, the candidate's skills, strengths, weaknesses and practical improvements. Every review is saved in MySQL so it can be reopened or deleted later.

Built for the Britishway & Emika Exo.One AI & Full Stack Developer Intern assignment, **Option B: CVWise AI**.

## Problem and objectives

Job seekers rarely get specific feedback on their resume. CVWise AI gives that feedback in seconds.

- Accept a resume as a PDF upload or pasted text
- Identify skills, experience and qualifications
- Generate strengths, weaknesses and improvement suggestions
- Give a score with a written explanation
- Save and display previous reviews

## Features

- Landing page, dashboard, review form, results page, history page (all responsive)
- PDF drag-and-drop or browse, with type, size and empty-file validation, plus pasted-text input
- Server-side PDF text extraction
- AI analysis through the MWAPI gateway, called **only from the backend**
- AI output is parsed and validated before it is saved. Invalid output is rejected, never replaced by fake data
- Review history with view and delete (with confirmation)
- Dashboard numbers (total, average, highest, distribution, recent activity) calculated from the database

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, React Router, Axios, plain CSS |
| Backend | Node.js, Express, Multer, pdf-parse, express-rate-limit |
| Database | MySQL (mysql2, parameterized queries) |
| AI | MWAPI OpenAI-compatible gateway (`/chat/completions`) |

## Architecture

    Browser (React)  --HTTP-->  Express API  --SQL-->  MySQL (cvwise_ai)
                                    |
                                    +--HTTPS + Bearer key-->  MWAPI gateway

The browser never sees the AI key. The backend reads `AI_API_KEY`, `AI_BASE_URL` and `AI_MODEL` from `backend/.env`.

## Folder structure

    CVWise-AI/
      backend/
        database/migrate.js        creates/updates the resume_reviews table
        src/config/db.js           MySQL pool
        src/routes/                reviewRoutes.js
        src/controllers/           reviewController.js
        src/services/              aiService.js, pdfService.js, reviewService.js
        src/middleware/            upload, validateId, rateLimiter, errorHandler
        src/utils/                 AppError, asyncHandler, text cleaning
      frontend/
        src/pages/                 Landing, Dashboard, ReviewForm, ReviewDetail, History
        src/components/            Navbar, Footer, ScoreRing, ConfirmDialog, States, Icon
        src/api.js                 all backend calls
      docs/                        project report, demo script, screenshots

## Setup

Requirements: Node.js 20+, MySQL 8+.

### 1. Database

    CREATE DATABASE IF NOT EXISTS cvwise_ai CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

### 2. Backend

    cd backend
    npm install
    copy .env.example .env        (macOS/Linux: cp .env.example .env)

Edit `backend/.env`: set `DB_PASSWORD`, `AI_API_KEY` and `AI_MODEL` (the exact model name from your supervisor). Then:

    npm run db:migrate            creates the table, safe to run again
    npm run dev                   http://localhost:5000

Check it: http://localhost:5000/api/health

### 3. Frontend

    cd frontend
    npm install
    npm run dev                   http://localhost:5173

## Environment variables (backend/.env)

| Name | Purpose |
|---|---|
| PORT | API port (default 5000) |
| CORS_ORIGIN | Allowed browser origins, comma separated |
| RATE_LIMIT_MAX | Review submissions per minute per IP (default 5) |
| DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, DB_PORT | MySQL connection |
| AI_API_KEY | MWAPI key (secret, never commit) |
| AI_BASE_URL | `https://api.mwapi.dev/v1` |
| AI_MODEL | Exact model name from the supervisor |

Frontend (`frontend/.env`, optional): `VITE_API_URL` (backend address, not secret).

## API

| Method | URL | Description |
|---|---|---|
| GET | /api/health | Server and database check |
| POST | /api/reviews | Create a review. JSON `{ "resumeText": "...", "candidateName": "..." }` or multipart form with a PDF in field `resume` |
| GET | /api/reviews?page=1&limit=10 | List reviews, newest first |
| GET | /api/reviews/stats | Dashboard statistics |
| GET | /api/reviews/:id | One full review |
| DELETE | /api/reviews/:id | Delete a review |

Errors always return `{ "success": false, "message": "..." }` with a suitable status (400 validation, 404 not found, 413 file too large, 422 unreadable PDF or not a resume, 429 rate limit, 502/503/504 AI problems).

## Database

Table `resume_reviews`: id, candidate_name, source_type (text/pdf), original_filename, status, resume_text, summary, skills, soft_skills, experience, qualifications, strengths, weaknesses, improvements, recommended_skills (JSON), score, score_explanation, model_used, created_at.

## Security

- AI key only in `backend/.env`, never logged, never sent to the browser, `.env` is git-ignored
- Parameterized SQL everywhere, numeric ID validation
- PDF checked for type, extension, size (5 MB), empty file and `%PDF-` header; processed in memory, not stored on disk
- Resume text is sent to the AI inside delimiters with an instruction to treat it as data (prompt-injection guard)
- AI output is normalised and length-limited before it is saved
- CORS restricted to configured origins, review endpoint rate limited

## Sample data versus real AI results

The app contains **no sample or hardcoded analysis**. Every score and every list comes from the AI response saved in MySQL. If the AI is unreachable, the user sees an error and nothing is saved.

## Screenshots

Add your own screenshots to `docs/screenshots/` (landing, review form, results, history, dashboard) after running the app.

## Known limitations

- Scanned (image-only) PDFs have no extractable text and are rejected
- A review can take 20 to 90 seconds because the model reasons before answering
- Resumes are limited to 20,000 characters and PDFs to 5 MB
- No user accounts: all reviews are visible to everyone who can open the app
- The score is the AI's judgement and may vary slightly between runs

## Job advertisement matching and score breakdown

- On the **Review a resume** page you can paste an optional job advertisement. The AI then also returns a match percentage, the requirements the CV meets, the requirements it is missing and tips to fit the job better.
- Every new review also stores a score breakdown (clarity, skills, experience, achievements, education) that the Dashboard and the review page chart.
- After pulling these changes run `npm run db:migrate` in the `backend` folder once. It only adds the new columns and never deletes data. Reviews saved earlier simply show no breakdown or job match.
