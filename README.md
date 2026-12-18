# CVWise AI - AI Resume Reviewer

Full stack web application that reviews resume text using an AI API and produces a feedback report.
Built for the Britishway & Emika Exo.One AI & Full Stack Developer Intern assignment (Option B).

## Tech stack
- Frontend: React + Vite, Axios
- Backend: Node.js, Express
- Database: MySQL (mysql2/promise)
- AI: OpenAI-compatible API gateway (called from the backend only)

## Project structure
cd D:\PROJECTS\CVWise-AI
@'
# CVWise AI - AI Resume Reviewer

Full stack web application that reviews resume text using an AI API and produces a feedback report.
Built for the Britishway & Emika Exo.One AI & Full Stack Developer Intern assignment (Option B).

## Tech stack

- Frontend: React + Vite, Axios
- Backend: Node.js, Express
- Database: MySQL (mysql2/promise)
- AI: OpenAI-compatible API gateway (called from the backend only)

## Project structure

    CVWise-AI/
      backend/    Express API (src/config, controllers, routes, services, middleware, utils)
      frontend/   React + Vite app

## Setup

### 1. Database

Create the database in MySQL:

    CREATE DATABASE IF NOT EXISTS cvwise_ai CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

### 2. Backend

    cd backend
    npm install
    copy .env.example .env

Open backend/.env and fill in your own values (DB_PASSWORD, AI_API_KEY, AI_MODEL).
Never commit the .env file. Then start the server:

    npm run dev

Health check: http://localhost:5000/api/health

### 3. Frontend

    cd frontend
    npm install
    npm run dev

Open http://localhost:5173

## Environment variables (backend/.env)

PORT, DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, DB_PORT, AI_API_KEY, AI_BASE_URL, AI_MODEL

## Status

Day 1 complete: project setup, database connection, health endpoint and homepage.
Resume review features are in progress.

## Database tables

After creating the database, create or update the tables. This is safe to run more than once and never deletes data:

    cd backend
    npm run db:migrate

## API endpoints

| Method | URL | Description |
|---|---|---|
| GET | /api/health | Server and database health check |
| POST | /api/reviews | Save a resume. Send JSON `{ "resumeText": "...", "candidateName": "..." }` or a multipart form with a PDF in the field `resume` |
| GET | /api/reviews?page=1&limit=10 | List saved reviews (newest first, paginated) |
| GET | /api/reviews/:id | Get one review |
| DELETE | /api/reviews/:id | Delete a review |

Resume rules: PDF only, maximum 5 MB, text must be 100 to 20000 characters. PDFs are processed in memory and are not stored on disk. Scanned (image-only) PDFs are rejected because they contain no extractable text.

## Known limitations

- Every review calls the AI service, which uses part of a limited usage quota. Submissions are limited to 5 per minute per client.
- The AI model is a reasoning model, so a review can take 20 to 90 seconds.
- Scanned (image-only) PDFs are rejected because they contain no extractable text.
- Only text-based resumes up to 20000 characters and PDFs up to 5 MB are accepted.

