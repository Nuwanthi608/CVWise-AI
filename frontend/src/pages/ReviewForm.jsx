import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "../components/Icon";
import { createReview, errorMessage } from "../api";
import { formatSize } from "../utils";

const MAX_FILE = 5 * 1024 * 1024;
const MIN_TEXT = 100;
const MAX_TEXT = 20000;
const MIN_JOB = 40;
const MAX_JOB = 8000;

function checkFile(file) {
  if (file.size === 0) return "This file is empty.";
  if (file.type !== "application/pdf" || !file.name.toLowerCase().endsWith(".pdf")) return "Only PDF files are allowed.";
  if (file.size > MAX_FILE) return "The PDF is too large. The maximum size is 5 MB.";
  return "";
}

export default function ReviewForm() {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [mode, setMode] = useState("pdf");
  const [file, setFile] = useState(null);
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  const [job, setJob] = useState("");
  const [jobMode, setJobMode] = useState("pdf");
  const [jobFile, setJobFile] = useState(null);
  const jobInputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  // Shows how long the AI request has been running (the model can take up to ~90 seconds)
  useEffect(() => {
    if (!busy) return undefined;
    const t = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [busy]);

  const pickJobFile = (f) => {
    if (!f) return;
    const problem = checkFile(f);
    setError(problem);
    setJobFile(problem ? null : f);
  };

  const pickFile = (f) => {
    if (!f) return;
    const problem = checkFile(f);
    setError(problem);
    setFile(problem ? null : f);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length > 1) return setError("Please drop one PDF at a time.");
    pickFile(e.dataTransfer.files[0]);
  };

  const trimmed = text.trim();
  const jobTrimmed = jobMode === "text" ? job.trim() : "";
  const jobOk = jobTrimmed.length === 0 || (jobTrimmed.length >= MIN_JOB && jobTrimmed.length <= MAX_JOB);
  const ready = (mode === "pdf" ? Boolean(file) : trimmed.length >= MIN_TEXT && trimmed.length <= MAX_TEXT) && jobOk;

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (mode === "pdf" && !file) return setError("Choose a PDF resume first.");
    if (mode === "text" && trimmed.length < MIN_TEXT) return setError(`Add at least ${MIN_TEXT} characters of resume text.`);
    if (mode === "text" && trimmed.length > MAX_TEXT) return setError(`The text is too long. The maximum is ${MAX_TEXT} characters.`);

    if (jobTrimmed && jobTrimmed.length < MIN_JOB) return setError(`The job advertisement is too short. Add at least ${MIN_JOB} characters or leave it empty.`);
    if (jobTrimmed.length > MAX_JOB) return setError(`The job advertisement is too long. The maximum is ${MAX_JOB} characters.`);

    setError("");
    setElapsed(0);
    setBusy(true);
    try {
      const review = await createReview({
        file: mode === "pdf" ? file : null,
        resumeText: mode === "text" ? trimmed : undefined,
        candidateName: name.trim() || undefined,
        jobDescription: jobTrimmed || undefined,
        jobFile: jobMode === "pdf" ? jobFile : null,
      });
      navigate(`/reviews/${review.id}`);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <div className="container page narrow">
      <div className="page-head">
        <div>
          <h1>Review a resume</h1>
          <p className="muted">Upload a PDF or paste the text. Add a job advertisement (PDF or text) to check how well the resume fits it.</p>
        </div>
      </div>

      <form className="card form" onSubmit={submit} noValidate>
        <div className="tabs" role="tablist">
          <button type="button" role="tab" aria-selected={mode === "pdf"} className={mode === "pdf" ? "active" : ""} onClick={() => { setMode("pdf"); setError(""); }} disabled={busy}>
            <Icon name="upload" size={16} /> Upload PDF
          </button>
          <button type="button" role="tab" aria-selected={mode === "text"} className={mode === "text" ? "active" : ""} onClick={() => { setMode("text"); setError(""); }} disabled={busy}>
            <Icon name="text" size={16} /> Paste text
          </button>
        </div>

        {mode === "pdf" ? (
          <div
            className={`dropzone ${dragging ? "dragging" : ""} ${file ? "has-file" : ""}`}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
          >
            <input ref={inputRef} type="file" accept="application/pdf,.pdf" hidden onChange={(e) => { pickFile(e.target.files[0]); e.target.value = ""; }} />
            {file ? (
              <div className="file-info">
                <span className="icon-box"><Icon name="file" /></span>
                <div>
                  <strong>{file.name}</strong>
                  <small>{formatSize(file.size)} · PDF</small>
                </div>
                <button type="button" className="icon-btn" aria-label="Remove file" onClick={() => setFile(null)} disabled={busy}>
                  <Icon name="x" size={18} />
                </button>
              </div>
            ) : (
              <>
                <span className="icon-box"><Icon name="upload" /></span>
                <p><strong>Drag and drop your resume here</strong></p>
                <small>PDF only, up to 5 MB. Scanned image PDFs cannot be read.</small>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => inputRef.current.click()} disabled={busy}>Browse files</button>
              </>
            )}
          </div>
        ) : (
          <div className="field">
            <label htmlFor="resume-text">Resume text</label>
            <textarea
              id="resume-text" rows={12} value={text} disabled={busy}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste the full text of your resume here"
            />
            <small className={trimmed.length > MAX_TEXT ? "count over" : "count"}>
              {trimmed.length.toLocaleString()} / {MAX_TEXT.toLocaleString()} characters (minimum {MIN_TEXT})
            </small>
          </div>
        )}

        <div className="field">
          <label htmlFor="cand-name">Candidate name <span className="optional">optional</span></label>
          <input id="cand-name" type="text" maxLength={150} value={name} disabled={busy} onChange={(e) => setName(e.target.value)} placeholder="Leave blank to use the name found in the resume" />
        </div>

        <div className="field">
          <label>Job advertisement <span className="optional">optional</span></label>
          <div className="tabs tabs-sm" role="tablist">
            <button type="button" role="tab" aria-selected={jobMode === "pdf"} className={jobMode === "pdf" ? "active" : ""} onClick={() => { setJobMode("pdf"); setError(""); }} disabled={busy}>
              <Icon name="upload" size={15} /> Upload PDF
            </button>
            <button type="button" role="tab" aria-selected={jobMode === "text"} className={jobMode === "text" ? "active" : ""} onClick={() => { setJobMode("text"); setError(""); }} disabled={busy}>
              <Icon name="text" size={15} /> Paste text
            </button>
          </div>

          {jobMode === "pdf" ? (
            <div className={`dropzone dropzone-sm ${jobFile ? "has-file" : ""}`}>
              <input ref={jobInputRef} type="file" accept="application/pdf,.pdf" hidden onChange={(e) => { pickJobFile(e.target.files[0]); e.target.value = ""; }} />
              {jobFile ? (
                <div className="file-info">
                  <span className="icon-box"><Icon name="file" /></span>
                  <div>
                    <strong>{jobFile.name}</strong>
                    <small>{formatSize(jobFile.size)} · PDF</small>
                  </div>
                  <button type="button" className="icon-btn" aria-label="Remove job advertisement" onClick={() => setJobFile(null)} disabled={busy}>
                    <Icon name="x" size={18} />
                  </button>
                </div>
              ) : (
                <>
                  <small>Browse a job advertisement PDF to check how well the resume matches it.</small>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => jobInputRef.current.click()} disabled={busy}>Browse job advertisement</button>
                </>
              )}
            </div>
          ) : (
            <>
              <textarea
                id="job-ad" rows={7} value={job} disabled={busy}
                onChange={(e) => setJob(e.target.value)}
                placeholder="Paste a job advertisement to see how well this resume matches it and which requirements are missing"
              />
              <small className={job.trim().length > MAX_JOB || (job.trim().length > 0 && job.trim().length < MIN_JOB) ? "count over" : "count"}>
                {job.trim().length.toLocaleString()} / {MAX_JOB.toLocaleString()} characters{job.trim().length > 0 ? ` (minimum ${MIN_JOB})` : ""}
              </small>
            </>
          )}
        </div>

        {error && <div className="alert" role="alert"><Icon name="alert" size={18} /> {error}</div>}

        <button className="btn btn-primary btn-lg btn-block" type="submit" disabled={busy || !ready}>
          {busy ? <><span className="spinner sm" /> Analyzing... {elapsed}s</> : <><Icon name="spark" size={18} /> Analyze resume</>}
        </button>
        {busy && <p className="hint">The AI is reading your resume. This can take up to 90 seconds, so please keep this page open.</p>}
      </form>
    </div>
  );
}