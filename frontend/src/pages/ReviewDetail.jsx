import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Icon from "../components/Icon";
import ScoreRing from "../components/ScoreRing";
import ScoreBreakdown from "../components/ScoreBreakdown";
import JobMatch from "../components/JobMatch";
import ConfirmDialog from "../components/ConfirmDialog";
import { ErrorState, Loading } from "../components/States";
import { deleteReview, errorMessage, getReview } from "../api";
import { formatDateTime, scoreBand } from "../utils";
import "../features.css";

function Tags({ items, empty }) {
  if (!items.length) return <p className="muted">{empty}</p>;
  return <ul className="tags">{items.map((t, i) => <li key={`${t}-${i}`}>{t}</li>)}</ul>;
}

function Bullets({ items, empty, tone }) {
  if (!items.length) return <p className="muted">{empty}</p>;
  return (
    <ul className={`bullets ${tone || ""}`}>
      {items.map((t, i) => <li key={i}>{t}</li>)}
    </ul>
  );
}

// key={id} resets all state when the user opens a different review
export default function ReviewDetail() {
  const { id } = useParams();
  return <ReviewView key={id} id={id} />;
}

function ReviewView({ id }) {
  const navigate = useNavigate();
  const [review, setReview] = useState(null);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getReview(id)
      .then((r) => !cancelled && setReview(r))
      .catch((e) => !cancelled && setError(errorMessage(e)));
    return () => { cancelled = true; };
  }, [id, attempt]);

  const load = () => {
    setError("");
    setReview(null);
    setAttempt((n) => n + 1);
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await deleteReview(id);
      navigate("/history");
    } catch (e) {
      setConfirm(false);
      setDeleting(false);
      setError(errorMessage(e));
    }
  };

  // Opens the print dialog. Choose "Save as PDF" as the destination to download the report.
  const downloadPdf = () => {
    const previousTitle = document.title;
    document.title = `CVWise review - ${review?.candidate_name || "resume"}`;
    window.print();
    document.title = previousTitle;
  };

  if (error) {
    return (
      <div className="container page">
        <ErrorState message={error} onRetry={load} />
        <p className="center"><Link to="/history" className="link">Back to history</Link></p>
      </div>
    );
  }
  if (!review) return <div className="container page"><Loading label="Loading review" /></div>;

  const band = scoreBand(review.score);

  return (
    <div className="container page print-area">
      <div className="print-only">CVWise AI · Resume review report</div>

      <Link to="/history" className="back-link"><Icon name="back" size={16} /> Review history</Link>

      <div className="card result-hero">
        <ScoreRing score={review.score} />
        <div className="result-hero-main">
          <span className={`badge badge-${band.key}`}>{band.label}</span>
          <h1>{review.candidate_name || "Unnamed candidate"}</h1>
          {review.summary && <p className="summary">{review.summary}</p>}
          <p className="meta">
            Reviewed {formatDateTime(review.created_at)} · {review.source_type === "pdf" ? review.original_filename || "PDF upload" : "Pasted text"} · AI model: {review.model_used || "unknown"}
          </p>
        </div>
        <div className="result-actions">
          <button className="btn btn-outline btn-sm" onClick={downloadPdf}><Icon name="file" size={16} /> Download PDF</button>
          <Link to="/review" className="btn btn-primary btn-sm"><Icon name="plus" size={16} /> New review</Link>
          <button className="btn btn-ghost-danger btn-sm" onClick={() => setConfirm(true)}><Icon name="trash" size={16} /> Delete</button>
        </div>
      </div>

      <div className="grid grid-2">
        <section className="card span-2">
          <h2><Icon name="target" size={20} /> Why this score</h2>
          <p className="prose">{review.score_explanation}</p>
          {review.score_breakdown && (
            <div className="latest-sub">
              <h3>Score breakdown</h3>
              <ScoreBreakdown breakdown={review.score_breakdown} />
            </div>
          )}
        </section>

        {review.match_score !== null && review.match_score !== undefined && (
          <section className="card span-2">
            <h2><Icon name="briefcase" size={20} /> Job match</h2>
            <JobMatch review={review} />
          </section>
        )}

        <section className="card">
          <h2><Icon name="bolt" size={20} /> Technical skills</h2>
          <Tags items={review.skills} empty="No technical skills were found." />
        </section>
        <section className="card">
          <h2><Icon name="user" size={20} /> Soft skills</h2>
          <Tags items={review.soft_skills} empty="No soft skills were found." />
        </section>

        <section className="card">
          <h2><Icon name="briefcase" size={20} /> Work experience</h2>
          <p className="prose">{review.experience || "No work experience was found."}</p>
        </section>
        <section className="card">
          <h2><Icon name="cap" size={20} /> Qualifications</h2>
          <Bullets items={review.qualifications} empty="No qualifications were found." />
        </section>

        <section className="card">
          <h2 className="tone-good"><Icon name="check" size={20} /> Strengths</h2>
          <Bullets items={review.strengths} empty="No strengths were listed." tone="good" />
        </section>
        <section className="card">
          <h2 className="tone-warn"><Icon name="alert" size={20} /> Weaknesses</h2>
          <Bullets items={review.weaknesses} empty="No weaknesses were listed." tone="warn" />
        </section>

        <section className="card">
          <h2><Icon name="spark" size={20} /> Improvement suggestions</h2>
          <Bullets items={review.improvements} empty="No suggestions were listed." />
        </section>
        <section className="card">
          <h2><Icon name="book" size={20} /> Recommended skills</h2>
          <Tags items={review.recommended_skills} empty="No recommended skills were listed." />
        </section>
      </div>

      {confirm && (
        <ConfirmDialog
          title="Delete this review?"
          message="This review will be permanently removed. This cannot be undone."
          confirmLabel="Delete review"
          busy={deleting}
          onConfirm={remove}
          onCancel={() => setConfirm(false)}
        />
      )}
    </div>
  );
}