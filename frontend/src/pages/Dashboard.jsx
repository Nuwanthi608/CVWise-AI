import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import ScoreTrend from "../components/ScoreTrend";
import ScoreRing from "../components/ScoreRing";
import ScoreBreakdown from "../components/ScoreBreakdown";
import JobMatch from "../components/JobMatch";
import { ErrorState, Loading } from "../components/States";
import { errorMessage, getStats, listReviews } from "../api";
import { formatDate, scoreBand } from "../utils";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [trend, setTrend] = useState(null); // more reviews for the progress chart
  const [error, setError] = useState("");

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getStats()
      .then((s) => !cancelled && setStats(s))
      .catch((e) => !cancelled && setError(errorMessage(e)));
    return () => { cancelled = true; };
  }, [attempt]);

  // Loads up to 30 reviews for the chart. If this fails, the chart uses the recent activity list instead.
  useEffect(() => {
    let cancelled = false;
    listReviews(1, 30)
      .then((d) => !cancelled && setTrend(d.reviews))
      .catch(() => !cancelled && setTrend(null));
    return () => { cancelled = true; };
  }, [attempt]);

  const load = () => {
    setError("");
    setStats(null);
    setAttempt((n) => n + 1);
  };

  if (error) return <div className="container page"><ErrorState message={error} onRetry={load} /></div>;
  if (!stats) return <div className="container page"><Loading label="Loading dashboard" /></div>;

  const { total, averageScore, highestScore, distribution, recent, latest } = stats;
  const bands = [
    { key: "excellent", label: "Excellent (80+)", count: distribution.excellent },
    { key: "good", label: "Good (60-79)", count: distribution.good },
    { key: "needs-work", label: "Needs work (under 60)", count: distribution.needs_work },
  ];

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">Live numbers from your saved reviews.</p>
        </div>
      </div>

      <div className="grid grid-3">
        <div className="card stat">
          <span className="icon-box"><Icon name="file" /></span>
          <div><span className="stat-value">{total}</span><span className="stat-label">Total reviews</span></div>
        </div>
        <div className="card stat">
          <span className="icon-box"><Icon name="trend" /></span>
          <div>
            <span className="stat-value">{averageScore ?? "-"}</span>
            <span className="stat-label">{total ? `Average score from ${total} review${total > 1 ? "s" : ""}` : "Average score (needs a review)"}</span>
          </div>
        </div>
        <div className="card stat">
          <span className="icon-box"><Icon name="target" /></span>
          <div><span className="stat-value">{highestScore ?? "-"}</span><span className="stat-label">Highest score</span></div>
        </div>
      </div>

      {latest && (
        <section className="card latest-card">
          <div className="card-head">
            <h2>Latest CV analysis</h2>
            <Link to={`/reviews/${latest.id}`} className="link">Open full report</Link>
          </div>
          <div className="latest-grid">
            <div>
              <div className="latest-score">
                <ScoreRing score={latest.score} size={120} />
                <div>
                  <small className="muted">{formatDate(latest.created_at)}</small>
                  <h3>{latest.candidate_name || "Unnamed candidate"}</h3>
                  <span className={`badge badge-${scoreBand(latest.score).key}`}>{scoreBand(latest.score).label}</span>
                </div>
              </div>
              {latest.score_breakdown ? (
                <ScoreBreakdown breakdown={latest.score_breakdown} />
              ) : (
                <p className="muted">This review was saved before score breakdowns existed. Review a new CV to see the breakdown.</p>
              )}
            </div>
            <div>
              {latest.match_score !== null && latest.match_score !== undefined ? (
                <JobMatch review={latest} compact />
              ) : (
                <div className="empty-inline">
                  <p>No job advertisement was added to this review. Add one on the review page to see how well the CV matches the job and which requirements are missing.</p>
                  <Link to="/review" className="btn btn-primary btn-sm">Match a CV to a job</Link>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      <div className="grid dash-grid">
        <section className="card">
          <div className="card-head">
            <h2>Recent activity</h2>
            <Link to="/history" className="link">View all</Link>
          </div>
          {recent.length === 0 ? (
            <div className="empty-inline">
              <p>No reviews yet. Upload your first resume to see activity here.</p>
              <Link to="/review" className="btn btn-primary btn-sm">Upload a resume</Link>
            </div>
          ) : (
            <ul className="activity">
              {recent.map((r) => (
                <li key={r.id}>
                  <Link to={`/reviews/${r.id}`} className="activity-row">
                    <span className="avatar"><Icon name={r.source_type === "pdf" ? "file" : "text"} size={16} /></span>
                    <span className="activity-main">
                      <strong>{r.candidate_name || "Unnamed candidate"}</strong>
                      <small>{formatDate(r.created_at)} · {r.source_type === "pdf" ? "PDF upload" : "Pasted text"}</small>
                    </span>
                    <span className={`badge badge-${scoreBand(r.score).key}`}>{r.score}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="stack">
          <section className="card">
            <h2>Score distribution</h2>
            {total === 0 ? (
              <p className="muted">Appears after your first review.</p>
            ) : (
              <ul className="bars">
                {bands.map((b) => (
                  <li key={b.key}>
                    <div className="bar-label"><span>{b.label}</span><strong>{b.count}</strong></div>
                    <div className="bar-track"><div className={`bar-fill ${b.key}`} style={{ width: `${(b.count / total) * 100}%` }} /></div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <section className="card trend-card">
        <div className="card-head">
          <h2>Score progress</h2>
          <span className="muted">Last reviews, oldest to newest</span>
        </div>
        <ScoreTrend reviews={trend ?? recent} />
      </section>
    </div>
  );
}