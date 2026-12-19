---
title: "CVWise AI - Project Report"
subtitle: "AI Resume Reviewer | Britishway & Emika Exo.One Intern Assignment (Option B)"
---

# 1. Introduction

CVWise AI is a full stack web application that reviews a resume with an AI model and produces a candidate feedback report. This report covers the selected project, completed features, architecture, AI integration, database design, tests, challenges and incomplete items, as required by the assignment.

**Selected project:** Option B, CVWise AI.

# 2. Problem statement and objectives

Job seekers rarely receive specific feedback on their resume. The objective is a working application where a user submits a resume and receives skills, strengths, improvement suggestions and a score with an explanation, and where earlier reviews are saved and can be reopened.

# 3. Requirements

| Assignment requirement | Where it is met |
|---|---|
| Paste resume text or upload a PDF | Review page: drag-and-drop PDF, browse button, pasted text |
| Identify skills, experience, qualifications | AI fields: technical skills, soft skills, experience, qualifications |
| Strengths and improvement suggestions | AI fields: strengths, weaknesses, improvements, recommended skills |
| Score with clear explanation | Score 0-100 and score explanation |
| Save and display previous reviews | MySQL storage, History and Details pages |
| AI calls from backend only, env variables | `aiService.js` reads AI_API_KEY, AI_BASE_URL, AI_MODEL |
| Error handling (timeouts, quota, rate limit) | Mapped to clear messages, nothing saved on failure |
| .env.example, .env ignored | Provided and git-ignored |
| Responsive UI | Tested layouts at desktop and mobile breakpoints in CSS |
| README, report, demo | README.md, this report, DEMO_SCRIPT.md |

# 4. Technologies

React 19 + Vite, React Router, Axios, plain CSS (frontend); Node.js, Express, Multer, pdf-parse, express-rate-limit (backend); MySQL with mysql2 (database); MWAPI OpenAI-compatible gateway (AI); Git and GitHub.

# 5. System architecture

The React app talks only to the Express API. The API validates input, extracts PDF text, calls the AI gateway with the server-side key, validates the AI answer, and stores the result in MySQL. Layers in the backend: routes, controllers, services (AI, PDF, reviews), middleware (upload, ID validation, rate limit, error handler) and a MySQL pool.

# 6. Database design

One table, `resume_reviews`, stores each review together with the AI analysis.

| Column | Type | Notes |
|---|---|---|
| id | INT, PK, auto increment | |
| candidate_name | VARCHAR(150) | from AI or user |
| source_type | ENUM(text, pdf) | |
| original_filename | VARCHAR(255) | PDF name only |
| status | ENUM(pending, completed, failed) | |
| resume_text | LONGTEXT | extracted or pasted text |
| summary, experience, score_explanation | TEXT | |
| skills, soft_skills, qualifications, strengths, weaknesses, improvements, recommended_skills | JSON | arrays |
| score | INT | 0-100 |
| model_used | VARCHAR(100) | model that produced the review |
| created_at | TIMESTAMP | indexed |

All queries are parameterized. A migration script adds missing columns without deleting data.

# 7. AI integration

- Endpoint: `{AI_BASE_URL}/chat/completions` with a Bearer key, from the backend only.
- The prompt defines a five-part scoring rubric (structure 20, skills 25, experience 25, achievements 20, education/links 10) and requires a single JSON object.
- Resume text is wrapped in `<resume>` tags and the model is told to treat it as data (prompt-injection guard).
- The response is stripped of code fences, parsed, normalised (types, lengths, score clamped to 0-100) and checked for required fields.
- Non-resume text is rejected (HTTP 422). Failures map to clear messages: invalid key (502), quota (503), rate limit (429), invalid model (502), timeout (504), network (502), empty or unreadable answer (502). Nothing is saved on failure and no fake result is ever shown.

# 8. Implementation summary

Existing backend (routes, controllers, services, migration) was inspected and kept. Work added in this phase: stats endpoint, JSON-column normalisation (works on MySQL and MariaDB), configurable CORS and rate limit, invalid-model error mapping, a fix for intermittent PDF extraction failures, and a complete new frontend: landing page, dashboard, review form with drag-and-drop, results page, history page with delete confirmation, details page, and a dark emerald design system.

# 9. Testing

**Environment note.** The development sandbox used for the final test run had no access to the MWAPI gateway and no real key. Backend, database and error-path tests therefore ran against a temporary local stand-in that imitates an OpenAI-compatible `/chat/completions` endpoint. That stand-in is not part of the project and its output is not shown as AI results. **A final run with the real MWAPI key must be done by the student on their own machine** (see the checklist at the end of DEMO_SCRIPT.md) and its observations added below.

| Test | Result |
|---|---|
| Health endpoint with database | Pass |
| Empty body, too-short text, both PDF and text | Rejected, HTTP 400 with clear message |
| Fake PDF (text renamed .pdf), empty file, non-PDF type | Rejected, HTTP 400 |
| 6 MB file | Rejected, HTTP 413 |
| Invalid JSON body, non-numeric ID, unknown ID | 400, 400, 404 |
| Text submission, PDF submission | Pass, saved to MySQL, arrays returned as lists |
| PDF as the very first request after server start | Pass after fix (see challenges) |
| AI failures: 401, 402, 429, 500, invalid model, empty answer, invalid JSON, non-resume | Each gives the right message, nothing saved |
| List, get by ID, stats, delete, get after delete | Pass (404 after delete) |
| SQL injection text in candidate name and ID | Stored as plain text / rejected, table intact |
| CORS preflight from frontend origin, other origin | Allowed / no CORS header |
| API key not in logs or frontend bundle | Pass |
| Frontend production build and ESLint | Pass, no errors |

Not yet verified by a person in a real browser: visual layout, drag-and-drop, mobile layout and the full click-through. These must be checked on the student's machine before recording the demo.

# 10. Results

The backend completes the whole workflow (input, validation, extraction, AI call, validation, save, list, detail, delete) and handles each failure case. Real AI output quality can only be judged after the live run with the supplied key; record observations here:

- Model name used: ______
- Typical response time: ______
- Scores and quality observed on 3 different resumes: ______

# 11. Challenges

- **Reasoning model latency.** Replies can take up to about 90 seconds, so the request timeout is long and the UI shows a running timer.
- **Intermittent PDF failure.** The first PDF parsed after a server start sometimes failed with "bad XRef entry", and the failed attempt damaged the buffer. Solved by retrying with a fresh copy each time; corrupt PDFs still fail after three attempts.
- **JSON columns.** MySQL returns parsed JSON, MariaDB returns text. A normaliser makes both return arrays.
- **Limited quota.** Prompts are concise and the review endpoint is rate limited.

# 12. Limitations

Scanned image PDFs are not supported (no OCR). Resumes are limited to 20,000 characters and PDFs to 5 MB. No user accounts. Scores are the AI's judgement and may vary between runs.

# 13. Future improvements

OCR for scanned PDFs, user accounts, job-description matching, export of a review as PDF, automated test suite, deployment.

# 14. Incomplete items

- Live verification with the real MWAPI key and exact model name
- Browser and mobile visual check
- Screenshots, demo recording, GitHub push

# 15. Conclusion

CVWise AI implements the full Option B workflow with a secure backend AI integration, validated and persisted results, a responsive interface, and documented setup. Remaining work is verification with the real credentials and the submission steps.
