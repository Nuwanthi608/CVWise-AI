import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Icon from "../components/Icon";
import ScoreRing from "../components/ScoreRing";
import { ErrorState, Loading } from "../components/States";
import { errorMessage, getReview } from "../api";
import { formatDateTime, scoreBand } from "../utils";
import "../features.css";

const list = (v) => (Array.isArray(v) ? v : []);

// Splits two lists into: only in the earlier review, in both, only in the later review
function diff(before, after) {
  const key = (s) => String(s).trim().toLowerCase();
  const b = new Map(before.map((s) => [key(s), s]));
  const a = new Map(after.map((s) => [key(s), s]));
  return {
    removed: [...b].filter(([k]) => !a.has(k)).map(([, v]) => v),
    kept: [...a].filter(([k]) => b.has(k)).map(([, v]) => v),
    added: [...a].filter(([k]) => !b.has(k)).map(([, v]) => v),
  };
}

function Group({ label, items, cls = "" }) {
  if (!items.length) return null;
  return (
    <div>
      <h4>{label}</h4>
      <ul className="tags">
        {items.map((t, i) => <li key={`${t}-${i}`} className={cls}>{t}</li>)}
      </ul>
    </div>
  );
}

function SkillDiff({ title, icon, data }) {
  const empty = !data.added.length && !data.kept.length && !data.removed.length;
  return (
    <section className="card">
      <h2><Icon name={icon} size={20} /> {title}</h2>
      {empty ? (
        <p className="muted">Nothing listed in either review.</p>
      ) : (
        <div className="cmp-diff">
          <Group label="New in the later review" items={data.added} cls="cmp-new" />
          <Group label="In both reviews" items={data.kept} />
          <Group label="No longer listed" items={data.removed} cls="cmp-lost" />
        </div>
      )}
    </section>
  );
}

function Items({ items, tone }) {
  if (!items.length) return <p className="muted">Nothing listed.</p>;
  return (
    <ul className={`bullets ${tone || ""}`}>
      {items.map((t, i) => <li key={i}>{t}</li>)}
    </ul>
  );
}

function SideBySide({ title, icon, tone, early, late }) {
  return (
    <section className="card cmp-section">
      <h2 className={tone ? `tone-${tone}` : ""}><Icon name={icon} size={20} /> {title}</h2>
      <div className="cmp-grid">
        <div>
          <h4 className="cmp-label">Earlier review</h4>
          <Items items={list(early)} tone={tone} />
        </div>
        <div>
          <h4 className="cmp-label">Later review</h4>
          <Items items={list(late)} tone={tone} />
        </div>
      </div>
    </section>
  );
}

function ReviewCard({ review, label }) {
  const band = scoreBand(review.score);
  return (
    <div className="card cmp-head">
      <ScoreRing score={review.score} />
      <div>
        <span className="cmp-tag">{label}</span>
        <h2>{review.candidate_name || "Unnamed candidate"}</h2>
        <p className="muted">{formatDateTime(review.created_at)}</p>
        <span className={`badge badge-${band.key}`}>{band.label}</span>{" "}
        <Link to={`/reviews/${review.id}`} className="link">View details</Link>
      </div>
    </div>
  );
}

// key resets the state when the two selected reviews change
export default function Compare() {
  const [params] = useSearchParams();
  const idA = params.get("a");
  const idB = params.get("b");
  return <CompareView key={`${idA}-${idB}`} idA={idA} idB={idB} />;
}

function CompareView({ idA, idB }) {
  const invalid = !idA || !idB || idA === idB;
  const [reviews, setReviews] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (invalid) return undefined;
    let cancelled = false;
    Promise.all([getReview(idA), getReview(idB)])
      .then(([x, y]) => {
        if (cancelled) return;
        // Earlier review first, later review second
        setReviews([x, y].sort((p, q) => new Date(p.created_at) - new Date(q.created_at)));
      })
      .catch((e) => !cancelled && setError(errorMessage(e)));
    return () => { cancelled = true; };
  }, [idA, idB, invalid, attempt]);

  const load = () => {
    setError("");
    setReviews(null);
    setAttempt((n) => n + 1);
  };

  if (invalid) {
    return (
      <div className="container page">
        <div className="state">
          <span className="icon-box"><Icon name="trend" /></span>
          <h3>Choose two reviews to compare</h3>
          <p>Tick exactly two reviews in your history, then press Compare.</p>
          <Link to="/history" className="btn btn-primary">Go to history</Link>
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="container page">
        <ErrorState message={error} onRetry={load} />
        <p className="center"><Link to="/history" className="link">Back to history</Link></p>
      </div>
    );
  }
  if (!reviews) return <div className="container page"><Loading label="Loading reviews" /></div>;

  const [early, late] = reviews;
  const change = Number(late.score) - Number(early.score);
  const tone = change > 0 ? "up" : change < 0 ? "down" : "same";
  const message =
    change > 0 ? `Improved by ${change} points` : change < 0 ? `Dropped by ${Math.abs(change)} points` : "No change in score";

  return (
    <div className="container page">
      <Link to="/history" className="back-link"><Icon name="back" size={16} /> Review history</Link>

      <div className="page-head">
        <div>
          <h1>Compare reviews</h1>
          <p className="muted">See what changed between two reviews.</p>
        </div>
      </div>

      <div className="cmp-grid">
        <ReviewCard review={early} label="Earlier review" />
        <ReviewCard review={late} label="Later review" />
      </div>

      <div className={`card cmp-delta ${tone}`}>
        <span className="icon-box"><Icon name="trend" /></span>
        <div>
          <strong>{message}</strong>
          <p className="muted">{early.score} → {late.score}</p>
        </div>
      </div>

      <div className="grid grid-2">
        <SkillDiff title="Technical skills" icon="bolt" data={diff(list(early.skills), list(late.skills))} />
        <SkillDiff title="Soft skills" icon="user" data={diff(list(early.soft_skills), list(late.soft_skills))} />
      </div>

      <SideBySide title="Strengths" icon="check" tone="good" early={early.strengths} late={late.strengths} />
      <SideBySide title="Weaknesses" icon="alert" tone="warn" early={early.weaknesses} late={late.weaknesses} />
      <SideBySide title="Improvement suggestions" icon="spark" early={early.improvements} late={late.improvements} />
    </div>
  );
}