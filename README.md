# CVWise AI - AI Resume Reviewer

CVWise AI reviews a resume with a real AI model and returns a score out of 100, the candidate's skills, strengths, weaknesses and practical improvements. Every review is saved in MySQL so it can be reopened, compared or deleted later.

Built for the Britishway & Emika Exo.One AI & Full Stack Developer Intern assignment, **Option B: CVWise AI**.

## Demo and documentation

- Demo screen recording: https://drive.google.com/file/d/1G8IKp2lA3qpvYGURYrYt3rDIvHpnmOBp/view?usp=sharing
- Project report: [docs/PROJECT_REPORT.md](docs/PROJECT_REPORT.md) (Word version: [docs/PROJECT_REPORT.docx](docs/PROJECT_REPORT.docx))
- Demo script: [docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md)
- Running locally: follow [Setup](#setup) below (frontend `http://localhost:5173`, backend `http://localhost:5000`)

## Problem and objectives

Job seekers rarely get specific feedback on their resume. CVWise AI gives that feedback in seconds.

- Accept a resume as a PDF upload or pasted text
- Identify skills, experience and qualifications
- Generate strengths, weaknesses and improvement suggestions
- Give a score with a written explanation
- Save and display previous reviews

## Features

- Landing page, dashboard, review form, results page, history page and compare page (all responsive for desktop and mobile)
- PDF drag-and-drop or browse, with type, size and empty-file validation, plus pasted-text input
- Server-side PDF text extraction
- AI analysis through the MWAPI gateway, called **only from the backend**
- AI output is parsed and validated before it is saved. Invalid output is rejected, never replaced by fake data
- Score breakdown (clarity, skills, experience, achievements, education) shown as charts
- Optional job advertisement matching: match percentage, requirements met, requirements missing and tips
- Review history with view, compare and delete (with confirmation)
- Dashboard numbers (total, average, highest, distribution, recent activity, score trend) calculated from the database
- Clear loading, empty and error states in the interface

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, React Router, Axios, plain CSS |
| Backend | Node.js, Express, Multer, pdf-parse, express-rate-limit |
| Database | MySQL (mysql2, parameterized queries) |
| AI | MWAPI OpenAI-compatible gateway (`/chat/completions`) |
| Version control | Git and GitHub |

## Architecture

    Browser (React)  --HTTP-->  Express API  --SQL-->  MySQL (cvwise_ai)
                                    |
                                    +--HTTPS + Bearer key-->  MWAPI gateway

Request flow for a review: the browser sends pasted text or a PDF to `POST /api/reviews`. The backend validates the input, extracts PDF text if needed, sends a prompt to the AI gateway, parses and validates the JSON answer, saves it to MySQL and returns the saved review.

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
        src/pages/                 Landing, Dashboard, ReviewForm, ReviewDetail, History, Compare
        src/components/            Navbar, Footer, ScoreRing, ScoreBreakdown, ScoreTrend, JobMatch, ConfirmDialog, States, Icon
        src/api.js                 all backend calls
      docs/                        project report, demo script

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

Placeholders only are in `backend/.env.example`. The real `.env` is git-ignored.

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

## AI integration

- Endpoint: `{AI_BASE_URL}/chat/completions` with header `Authorization: Bearer <AI_API_KEY>` (OpenAI-compatible format)
- The prompt asks for a strict JSON answer (summary, skills, experience, qualifications, strengths, weaknesses, improvements, score, score explanation, score breakdown and optional job match)
- The response is parsed, normalised, length-limited and validated before it is saved
- Resume text is sent inside delimiters with an instruction to treat it as data (prompt-injection guard)
- Handled failures: missing or invalid key, timeout, rate limit or quota response, gateway errors, malformed or non-JSON AI output. Each returns a clear error message and nothing is saved

## API

| Method | URL | Description |
|---|---|---|
| GET | /api/health | Server and database check |
| POST | /api/reviews | Create a review. JSON `{ "resumeText": "...", "candidateName": "..." }` or multipart form with a PDF in field `resume` (optional job advertisement text) |
| GET | /api/reviews?page=1&limit=10 | List reviews, newest first |
| GET | /api/reviews/stats | Dashboard statistics |
| GET | /api/reviews/:id | One full review |
| DELETE | /api/reviews/:id | Delete a review |

Errors always return `{ "success": false, "message": "..." }` with a suitable status (400 validation, 404 not found, 413 file too large, 422 unreadable PDF or not a resume, 429 rate limit, 502/503/504 AI problems).

## Database

Table `resume_reviews`: id, candidate_name, source_type (text/pdf), original_filename, status, resume_text, summary, skills, soft_skills, experience, qualifications, strengths, weaknesses, improvements, recommended_skills (JSON), score, score_explanation, score breakdown, job match fields, model_used, created_at.

`npm run db:migrate` only adds missing tables and columns and never deletes data. Run it once after pulling new changes. Reviews saved earlier simply show no breakdown or job match.

## Security

- AI key only in `backend/.env`, never logged, never sent to the browser, `.env` is git-ignored
- Parameterized SQL everywhere, numeric ID validation
- PDF checked for type, extension, size (5 MB), empty file and `%PDF-` header; processed in memory, not stored on disk
- Resume text is sent to the AI inside delimiters with an instruction to treat it as data (prompt-injection guard)
- AI output is normalised and length-limited before it is saved
- CORS restricted to configured origins, review endpoint rate limited

## Testing

Main workflow and edge cases were tested manually against the running app, with a real AI key and a real MySQL database.

| Area | Checked |
|---|---|
| Main workflow | Paste text, submit, receive AI review, saved in MySQL, shown in history, opened again |
| PDF upload | Valid text PDF reviewed correctly |
| Validation | Empty input, wrong file type, file over 5 MB, empty file, scanned (image-only) PDF, text that is not a resume |
| Data | View a review, delete with confirmation, invalid or unknown ID (400/404), dashboard numbers match database |
| AI failures | Missing or invalid API key, timeout, gateway error, invalid AI output. Clear error shown, nothing saved |
| Rate limit | Too many submissions return 429 with a clear message |
| Responsive UI | Desktop and mobile-sized screens |

Health check: `GET /api/health`.

## Sample data versus real AI results

The app contains **no sample or hardcoded analysis**. Every score and every list comes from the AI response saved in MySQL. If the AI is unreachable, the user sees an error and nothing is saved.

## Known limitations

- Scanned (image-only) PDFs have no extractable text and are rejected
- A review can take 20 to 90 seconds because the model reasons before answering
- Resumes are limited to 20,000 characters and PDFs to 5 MB
- - Login and Register are a front-end demo only. Accounts are stored in the browser's localStorage, with no backend authentication and no users table, so this is not real security. Reviews are saved in one shared table and are visible to everyone who can open the app. Server-side authentication (hashed passwords and sessions or JWT) is not implemented.
- The score is the AI's judgement and may vary slightly between runs
- No automated test suite. Testing was manual
