
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Tesseract from "tesseract.js";
import Icon from "../components/Icon";
import { createReview, errorMessage } from "../api";
import { formatSize } from "../utils";

const MAX_FILE = 5 * 1024 * 1024;
const MIN_TEXT = 100;
const MAX_TEXT = 20000;
const MIN_JOB = 40;
const MAX_JOB = 8000;

function checkResumeFile(file) {
  if (!file) return "";
  if (!file.size) return "This file is empty.";
  if (
    file.type !== "application/pdf" ||
    !file.name.toLowerCase().endsWith(".pdf")
  ) {
    return "Please upload a PDF resume.";
  }
  if (file.size > MAX_FILE) return "Maximum file size is 5 MB.";
  return "";
}

function checkJobImage(file) {
  if (!file) return "";
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    return "Please upload a JPG, PNG or WEBP image.";
  }
  if (!file.size) return "This image is empty.";
  if (file.size > MAX_FILE) return "Maximum image size is 5 MB.";
  return "";
}

export default function ReviewForm() {
  const navigate = useNavigate();

  const resumeInputRef = useRef(null);
  const jobInputRef = useRef(null);

  const [mode, setMode] = useState("pdf");
  const [file, setFile] = useState(null);
  const [text, setText] = useState("");
  const [name, setName] = useState("");

  const [jobMode, setJobMode] = useState("image");
  const [job, setJob] = useState("");
  const [jobFile, setJobFile] = useState(null);
  const [jobImage, setJobImage] = useState(null);
  const [jobImageUrl, setJobImageUrl] = useState("");

  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [ocrBusy, setOcrBusy] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  // Create and clean up the image preview URL.
  useEffect(() => {
    if (!jobImage) {
      setJobImageUrl("");
      return undefined;
    }

    const url = URL.createObjectURL(jobImage);
    setJobImageUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [jobImage]);

  // Track the AI analysis time.
  useEffect(() => {
    if (!busy) return undefined;

    const timer = setInterval(() => {
      setElapsed((seconds) => seconds + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [busy]);

  const pickResume = (selected) => {
    if (!selected) return;

    const problem = checkResumeFile(selected);
    setError(problem);
    setFile(problem ? null : selected);
  };

  const pickJobPdf = (selected) => {
    if (!selected) return;

    const problem = checkResumeFile(selected);
    setError(problem);
    setJobFile(problem ? null : selected);
  };

  // Read text from a job advertisement image.
  const processJobImage = async (selected) => {
    if (!selected) return;

    const problem = checkJobImage(selected);

    if (problem) {
      setError(problem);
      return;
    }

    try {
      setError("");
      setJobImage(selected);
      setJob("");
      setOcrBusy(true);
      setOcrProgress(0);

      const result = await Tesseract.recognize(selected, "eng", {
        logger: (message) => {
          if (message.status === "recognizing text") {
            setOcrProgress(Math.round(message.progress * 100));
          }
        },
      });

      const extracted = result.data.text.trim();

      if (!extracted || extracted.length < MIN_JOB) {
        setError(
          "Could not read enough text from this image. Please use a clearer image or paste the advertisement text."
        );
        setJobImage(null);
        setJob("");
      } else {
        setJob(extracted.slice(0, MAX_JOB));
        setOcrProgress(100);
      }
    } catch (err) {
      console.error("Image OCR error:", err);
      setError("Could not read this image. Please try another image.");
      setJobImage(null);
      setJob("");
    } finally {
      setOcrBusy(false);
    }
  };

  // Paste an image using Ctrl + V.
  const handleJobPaste = (event) => {
    const items = Array.from(event.clipboardData?.items || []);
    const imageItem = items.find((item) =>
      item.type.startsWith("image/")
    );

    if (!imageItem) return;

    event.preventDefault();

    const image = imageItem.getAsFile();

    if (image) {
      const extension = image.type.split("/")[1] || "png";

      const pastedImage = new File(
        [image],
        `job-advertisement.${extension}`,
        { type: image.type }
      );

      processJobImage(pastedImage);
    }
  };

  const handleJobDrop = (event) => {
    event.preventDefault();
    setDragging(false);

    const dropped = event.dataTransfer.files[0];

    if (dropped) {
      processJobImage(dropped);
    }
  };

  const trimmed = text.trim();
  const jobTrimmed = job.trim();

  const jobOk =
    !jobTrimmed ||
    (jobTrimmed.length >= MIN_JOB &&
      jobTrimmed.length <= MAX_JOB);

  const ready =
    (mode === "pdf"
      ? Boolean(file)
      : trimmed.length >= MIN_TEXT &&
        trimmed.length <= MAX_TEXT) &&
    jobOk &&
    !ocrBusy;

  const submit = async (event) => {
    event.preventDefault();

    if (busy) return;

    if (mode === "pdf" && !file) {
      setError("Choose a PDF resume first.");
      return;
    }

    if (mode === "text" && trimmed.length < MIN_TEXT) {
      setError(`Add at least ${MIN_TEXT} characters of resume text.`);
      return;
    }

    if (trimmed.length > MAX_TEXT) {
      setError(`Resume text cannot exceed ${MAX_TEXT} characters.`);
      return;
    }

    if (jobTrimmed && jobTrimmed.length < MIN_JOB) {
      setError(
        `Job advertisement needs at least ${MIN_JOB} characters.`
      );
      return;
    }

    if (jobTrimmed.length > MAX_JOB) {
      setError(
        `Job advertisement cannot exceed ${MAX_JOB} characters.`
      );
      return;
    }

    if (ocrBusy) {
      setError("Please wait until image reading is complete.");
      return;
    }

    setError("");
    setElapsed(0);
    setBusy(true);

    try {
      const review = await createReview({
        file: mode === "pdf" ? file : null,

        resumeText:
          mode === "text" ? trimmed : undefined,

        candidateName: name.trim() || undefined,

        // Do not send job text when a job PDF is selected.
        jobDescription:
          jobMode === "pdf"
            ? undefined
            : jobTrimmed || undefined,

        jobFile:
          jobMode === "pdf" ? jobFile : null,
      });

      navigate(`/reviews/${review.id}`);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  const changeJobMode = (newMode) => {
    setJobMode(newMode);
    setJob("");
    setJobFile(null);
    setJobImage(null);
    setOcrProgress(0);
    setError("");
  };

  return (
    <div className="container page narrow cv-form-page">
      <div className="cv-form-heading">
        <span className="cv-form-eyebrow">
          CVWISE AI · SMART CAREER TOOLS
        </span>

        <h1>
          Let's make your CV <span>stand out.</span>
        </h1>

        <p>
          Get intelligent feedback on your resume and discover
          how well you match your dream job.
        </p>
      </div>

      <form
        className="card form cv-form-card"
        onSubmit={submit}
        noValidate
      >
        {/* RESUME SECTION */}
        <div className="cv-section-heading">
          <span className="cv-step">01</span>

          <div>
            <h2>Your resume</h2>
            <p>Upload your CV or paste its contents.</p>
          </div>
        </div>

        <div className="tabs cv-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "pdf"}
            className={mode === "pdf" ? "active" : ""}
            onClick={() => {
              setMode("pdf");
              setError("");
            }}
            disabled={busy}
          >
            <Icon name="upload" size={16} />
            Upload PDF
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === "text"}
            className={mode === "text" ? "active" : ""}
            onClick={() => {
              setMode("text");
              setError("");
            }}
            disabled={busy}
          >
            <Icon name="text" size={16} />
            Paste text
          </button>
        </div>

        {mode === "pdf" ? (
          <div
            className={`dropzone cv-dropzone ${
              file ? "has-file" : ""
            }`}
          >
            <input
              ref={resumeInputRef}
              type="file"
              accept=".pdf,application/pdf"
              hidden
              onChange={(event) => {
                pickResume(event.target.files[0]);
                event.target.value = "";
              }}
            />

            {file ? (
              <div className="file-info">
                <span className="icon-box">
                  <Icon name="file" />
                </span>

                <div>
                  <strong>{file.name}</strong>
                  <small>{formatSize(file.size)} · PDF</small>
                </div>

                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Remove resume"
                  onClick={() => setFile(null)}
                  disabled={busy}
                >
                  <Icon name="x" size={18} />
                </button>
              </div>
            ) : (
              <>
                <span className="cv-upload-icon">
                  <Icon name="upload" size={25} />
                </span>

                <h3>Drop your resume here</h3>
                <p>PDF document · Maximum 5 MB</p>

                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => resumeInputRef.current?.click()}
                  disabled={busy}
                >
                  Browse files
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="field">
            <label htmlFor="resume-text">Resume text</label>

            <textarea
              id="resume-text"
              rows={10}
              value={text}
              disabled={busy}
              onChange={(event) => setText(event.target.value)}
              placeholder="Paste the full text of your resume here..."
            />

            <small className="count">
              {trimmed.length.toLocaleString()} /{" "}
              {MAX_TEXT.toLocaleString()} characters · Minimum{" "}
              {MIN_TEXT}
            </small>
          </div>
        )}

        <div className="field cv-name-field">
          <label htmlFor="cand-name">
            Candidate name{" "}
            <span className="optional">Optional</span>
          </label>

          <input
            id="cand-name"
            type="text"
            maxLength={150}
            value={name}
            disabled={busy}
            onChange={(event) => setName(event.target.value)}
            placeholder="Your name"
          />
        </div>

        <div className="cv-section-divider" />

        {/* JOB ADVERTISEMENT SECTION */}
        <div className="cv-section-heading">
          <span className="cv-step">02</span>

          <div>
            <h2>Job advertisement</h2>
            <p>
              Compare your CV with a job you're interested in.
            </p>
          </div>

          <span className="cv-optional-tag">Optional</span>
        </div>

        <div className="tabs cv-tabs cv-job-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={jobMode === "image"}
            className={jobMode === "image" ? "active" : ""}
            onClick={() => changeJobMode("image")}
            disabled={busy}
          >
            <Icon name="file" size={16} />
            Image
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={jobMode === "pdf"}
            className={jobMode === "pdf" ? "active" : ""}
            onClick={() => changeJobMode("pdf")}
            disabled={busy}
          >
            <Icon name="file" size={16} />
            PDF
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={jobMode === "text"}
            className={jobMode === "text" ? "active" : ""}
            onClick={() => changeJobMode("text")}
            disabled={busy}
          >
            <Icon name="text" size={16} />
            Text
          </button>
        </div>

        {/* IMAGE UPLOAD / PASTE */}
        {jobMode === "image" && (
          <div
            className={`cv-image-drop ${
              dragging ? "dragging" : ""
            } ${jobImage ? "has-image" : ""}`}
            tabIndex={0}
            onPaste={handleJobPaste}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleJobDrop}
          >
            <input
              ref={jobInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              hidden
              onChange={(event) => {
                processJobImage(event.target.files[0]);
                event.target.value = "";
              }}
            />

            {jobImage ? (
              <div className="cv-image-preview">
                <img
                  src={jobImageUrl}
                  alt="Job advertisement preview"
                />

                <div className="cv-image-info">
                  <strong>{jobImage.name}</strong>

                  <small>
                    {formatSize(jobImage.size)} · Image
                  </small>

                  {ocrBusy ? (
                    <span className="cv-ocr-status">
                      Reading image... {ocrProgress}%
                    </span>
                  ) : (
                    <span className="cv-ocr-status">
                      {jobTrimmed.length} characters extracted
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Remove job image"
                  onClick={() => {
                    setJobImage(null);
                    setJob("");
                    setOcrProgress(0);
                  }}
                  disabled={busy || ocrBusy}
                >
                  <Icon name="x" />
                </button>
              </div>
            ) : (
              <>
                <span className="cv-upload-icon">
                  <Icon name="file" size={25} />
                </span>

                <h3>Drop your job advertisement image</h3>

                <p>JPG, PNG or WEBP · Maximum 5 MB</p>

                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => jobInputRef.current?.click()}
                  disabled={busy || ocrBusy}
                >
                  Browse image
                </button>

                <div className="cv-paste-hint">
                  <span>OR</span>
                  <p>
                    Click this area and press{" "}
                    <kbd>Ctrl</kbd> + <kbd>V</kbd> to paste an image.
                  </p>
                </div>
              </>
            )}
          </div>
        )}

        {/* PDF UPLOAD */}
        {jobMode === "pdf" && (
          <div
            className={`dropzone dropzone-sm cv-dropzone ${
              jobFile ? "has-file" : ""
            }`}
          >
            <input
              ref={jobInputRef}
              type="file"
              accept=".pdf,application/pdf"
              hidden
              onChange={(event) => {
                pickJobPdf(event.target.files[0]);
                event.target.value = "";
              }}
            />

            {jobFile ? (
              <div className="file-info">
                <span className="icon-box">
                  <Icon name="file" />
                </span>

                <div>
                  <strong>{jobFile.name}</strong>
                  <small>{formatSize(jobFile.size)} · PDF</small>
                </div>

                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Remove job PDF"
                  onClick={() => setJobFile(null)}
                  disabled={busy}
                >
                  <Icon name="x" size={18} />
                </button>
              </div>
            ) : (
              <>
                <span className="cv-upload-icon">
                  <Icon name="file" size={24} />
                </span>

                <h3>Upload a job advertisement PDF</h3>
                <p>PDF document · Maximum 5 MB</p>

                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => jobInputRef.current?.click()}
                  disabled={busy}
                >
                  Browse PDF
                </button>
              </>
            )}
          </div>
        )}

        {/* TEXT INPUT */}
        {jobMode === "text" && (
          <div className="field">
            <label htmlFor="job-ad">
              Job advertisement text
            </label>

            <textarea
              id="job-ad"
              rows={7}
              value={job}
              disabled={busy}
              onChange={(event) => setJob(event.target.value)}
              placeholder="Paste the job title, responsibilities, skills and requirements..."
            />
          </div>
        )}

        {/* OCR PROGRESS */}
        {ocrBusy && (
          <div className="cv-ocr-progress">
            <div className="cv-ocr-progress-top">
              <span>Reading advertisement image</span>
              <strong>{ocrProgress}%</strong>
            </div>

            <div className="cv-progress-track">
              <span
                style={{ width: `${ocrProgress}%` }}
              />
            </div>

            <small>
              Please wait while the image text is extracted.
            </small>
          </div>
        )}

        {/* SHOW EXTRACTED TEXT */}
        {jobMode === "image" &&
          jobTrimmed &&
          !ocrBusy && (
            <details className="cv-extracted-text">
              <summary>
                View extracted advertisement text
              </summary>

              <textarea value={job} readOnly rows={6} />
            </details>
          )}

        {jobTrimmed && (
          <small className="count">
            {jobTrimmed.length.toLocaleString()} /{" "}
            {MAX_JOB.toLocaleString()} job characters
          </small>
        )}

        {/* ERROR MESSAGE */}
        {error && (
          <div className="alert" role="alert">
            <Icon name="alert" size={18} />
            {error}
          </div>
        )}

        {/* SUBMIT */}
        <button
          className="btn btn-primary btn-lg btn-block cv-submit"
          type="submit"
          disabled={busy || !ready}
        >
          {busy ? (
            <>
              <span className="spinner sm" />
              Analyzing... {elapsed}s
            </>
          ) : (
            <>
              <Icon name="spark" size={18} />
              Analyze my resume
            </>
          )}
        </button>

        {busy && (
          <p className="hint">
            Your resume is being analyzed. Please keep this page open.
          </p>
        )}
      </form>
    </div>
  );
}
