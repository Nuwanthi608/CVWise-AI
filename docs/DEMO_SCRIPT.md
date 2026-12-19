# Demo script (about 5 minutes)

Record your real screen. **Do not show backend/.env or the API key at any point.**

## Before recording
1. MySQL running, `npm run db:migrate` done, backend and frontend started.
2. Open http://localhost:5173 in a clean browser window.
3. Have two different real PDF resumes ready, plus one non-PDF file for the error demo.

## Steps
1. **Intro (15 s).** "This is CVWise AI, Option B. React frontend, Express backend, MySQL, and AI through the MWAPI gateway."
2. **Landing page (20 s).** Point at the green "Backend and database connected" badge, the features and How it works. Click **Get started**.
3. **Validation (30 s).** On the review page try the non-PDF file (error shown). Click the disabled Analyze button with nothing selected.
4. **Real AI request, PDF (60 s).** Drag a PDF in. Show the file name and size. Click **Analyze resume**. Point out the running timer. Explain: the PDF is sent to the backend, text is extracted, then sent to MWAPI from the server.
5. **Results (60 s).** Walk through the score ring, why this score, technical and soft skills, experience, qualifications, strengths, weaknesses, improvements, recommended skills. Say that all of this came from the AI response.
6. **Persistence (20 s).** Refresh the browser on the results page: the review is still there (loaded by ID from MySQL). Optionally show the row in MySQL Workbench with the key hidden.
7. **Second review, pasted text (45 s).** Use a different resume and the **Paste text** tab.
8. **History (30 s).** Open History: two reviews with scores and dates. Click **View details** on the older one.
9. **Dashboard (20 s).** Show total, average and distribution, which update from the database.
10. **Delete (20 s).** Delete a review, show the confirmation dialog, confirm, show it disappears.
11. **Security and code (30 s).** Show `.env.example` (placeholders only), `.gitignore`, and `aiService.js` reading `process.env`. Say the key never reaches the browser.
12. **Wrap-up (10 s).** Mention limitations: no scanned PDFs, 20-90 s response time, no accounts.

## Final checklist before submitting (deadline Monday 21 December 2026, 00:00)
- [ ] Real key and exact model in backend/.env; one real review works
- [ ] Mobile view checked (browser dev tools, narrow width)
- [ ] Fill in section 10 of the report with real observations
- [ ] Screenshots added to docs/screenshots and linked in README
- [ ] `git status` shows no .env; `git push` done; repository link opens
- [ ] Demo video recorded without showing the key
- [ ] Submit: GitHub URL, report, demo recording
