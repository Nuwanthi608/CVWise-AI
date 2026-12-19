import Icon from "./Icon";
import { matchBand } from "../utils";
import "../features.css";

// Donut chart showing the match percentage.
function MatchDonut({ score, size = 132 }) {
  const stroke = 14;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const band = matchBand(score);
  return (
    <div className={`jm-donut ${band.key}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} role="img" aria-label={`Job match ${score} percent`}>
        <circle cx={size / 2} cy={size / 2} r={r} className="jm-track" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2} cy={size / 2} r={r} className="jm-value" strokeWidth={stroke} fill="none"
          strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="jm-donut-text"><strong>{score}%</strong><span>match</span></div>
    </div>
  );
}

// Job match result: donut + matched/missing requirement counts + the two requirement lists.
// Draws nothing when the review was made without a job advertisement.
export default function JobMatch({ review, compact = false }) {
  if (review.match_score === null || review.match_score === undefined) return null;
  const score = Number(review.match_score);
  const matched = review.matched_requirements || [];
  const missing = review.missing_requirements || [];
  const total = matched.length + missing.length;
  const band = matchBand(score);

  return (
    <div className="jm">
      <div className="jm-top">
        <MatchDonut score={score} />
        <div className="jm-top-main">
          <span className={`jm-chip ${band.key}`}>{band.label}</span>
          {review.job_title && <h3>{review.job_title}</h3>}
          {review.match_summary && <p className="muted">{review.match_summary}</p>}
          {total > 0 && (
            <div className="jm-split" role="img" aria-label={`${matched.length} requirements met, ${missing.length} missing`}>
              <div className="jm-split-bar">
                <span className="met" style={{ width: `${(matched.length / total) * 100}%` }} />
                <span className="miss" style={{ width: `${(missing.length / total) * 100}%` }} />
              </div>
              <div className="jm-split-legend">
                <span><i className="dot met" /> {matched.length} met</span>
                <span><i className="dot miss" /> {missing.length} missing</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="jm-cols">
        <div>
          <h4 className="tone-good"><Icon name="check" size={16} /> Requirements you meet</h4>
          {matched.length ? <ul className="bullets good">{matched.map((t, i) => <li key={i}>{t}</li>)}</ul> : <p className="muted">None of the requirements were clearly shown.</p>}
        </div>
        <div>
          <h4 className="tone-warn"><Icon name="alert" size={16} /> Missing requirements</h4>
          {missing.length ? <ul className="bullets warn">{missing.map((t, i) => <li key={i}>{t}</li>)}</ul> : <p className="muted">No missing requirements found.</p>}
        </div>
      </div>

      {!compact && (review.match_tips || []).length > 0 && (
        <div className="jm-tips">
          <h4><Icon name="spark" size={16} /> How to fit this job better</h4>
          <ul className="bullets">{review.match_tips.map((t, i) => <li key={i}>{t}</li>)}</ul>
        </div>
      )}
    </div>
  );
}
