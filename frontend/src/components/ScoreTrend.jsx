import { formatDate } from "../utils";
import "../features.css";

const W = 720;
const H = 330;
const PAD = { l: 52, r: 30, t: 28, b: 70 };
const TICKS = [0, 20, 40, 60, 80, 100];

const shortDate = (v) => new Date(v).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const shortName = (n) => (n.length > 10 ? `${n.slice(0, 9)}…` : n);

// Line chart of review scores over time (oldest on the left, newest on the right).
// Axes, gridlines, a value above every point and the candidate under every point,
// so the chart can be read without hovering. `reviews` needs score + created_at on each item.
export default function ScoreTrend({ reviews }) {
  const points = (Array.isArray(reviews) ? reviews : [])
    .map((r) => ({
      id: r.id,
      score: Number(r.score),
      raw: r.created_at,
      time: new Date(r.created_at).getTime(),
      name: r.candidate_name || "Unnamed",
    }))
    .filter((p) => Number.isFinite(p.score) && Number.isFinite(p.time))
    .sort((a, b) => a.time - b.time)
    .slice(-10);

  if (points.length < 2) {
    return <p className="trend-empty">Add at least two reviews to see how your scores change over time.</p>;
  }

  const innerW = W - PAD.l - PAD.r;
  const innerH = H - PAD.t - PAD.b;
  const x = (i) => PAD.l + (innerW * i) / (points.length - 1);
  const y = (s) => PAD.t + innerH * (1 - Math.max(0, Math.min(100, s)) / 100);

  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p.score).toFixed(1)}`).join(" ");
  const area = `${line} L${x(points.length - 1).toFixed(1)} ${y(0)} L${x(0).toFixed(1)} ${y(0)} Z`;

  const first = points[0];
  const last = points[points.length - 1];
  const change = last.score - first.score;
  const tone = change > 0 ? "up" : change < 0 ? "down" : "same";
  const best = Math.max(...points.map((p) => p.score));

  return (
    <div>
      <div className="trend-meta">
        <span>First: <strong>{first.score}</strong></span>
        <span>Latest: <strong>{last.score}</strong></span>
        <span>Best: <strong>{best}</strong></span>
        <span className={`trend-change ${tone}`}>{change > 0 ? `+${change}` : change} points overall</span>
      </div>

      <div className="trend-scroll">
        <svg
          className="trend-svg"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`Score progress across ${points.length} reviews, from ${first.score} to ${last.score}`}
        >
          <defs>
            <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#60a5fa" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Shaded band for "Excellent" (80+) */}
          <rect x={PAD.l} y={y(100)} width={innerW} height={y(80) - y(100)} fill="#60a5fa" opacity="0.07" />

          {/* Horizontal gridlines with the score on the left */}
          {TICKS.map((g) => (
            <g key={g}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y(g)} y2={y(g)} stroke="#2c426e" strokeWidth="1" strokeDasharray={g === 0 ? "0" : "3 4"} />
              <text x={PAD.l - 10} y={y(g) + 4} textAnchor="end" fontSize="12" fill="#a8b6d0">{g}</text>
            </g>
          ))}

          {/* Band labels */}
          <text x={W - PAD.r - 4} y={y(80) - 5} textAnchor="end" fontSize="10.5" fill="#93c5fd">Excellent 80+</text>
          <text x={W - PAD.r - 4} y={y(60) - 5} textAnchor="end" fontSize="10.5" fill="#a78bfa">Good 60+</text>

          {/* Axis titles */}
          <text x={14} y={PAD.t + innerH / 2} fontSize="11.5" fill="#74839f" textAnchor="middle" transform={`rotate(-90 14 ${PAD.t + innerH / 2})`}>Score (out of 100)</text>

          <path d={area} fill="url(#trendFill)" />
          <path d={line} fill="none" stroke="#60a5fa" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />

          {points.map((p, i) => {
            const isLast = i === points.length - 1;
            return (
              <g key={p.id ?? i}>
                <line x1={x(i)} x2={x(i)} y1={y(0)} y2={y(0) + 5} stroke="#2c426e" />
                <circle cx={x(i)} cy={y(p.score)} r={isLast ? 7 : 5} fill={isLast ? "#60a5fa" : "#050a18"} stroke="#60a5fa" strokeWidth="2.5" />
                <text x={x(i)} y={y(p.score) - 13} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#e8f0ff">{p.score}</text>
                <text x={x(i)} y={y(0) + 22} textAnchor="middle" fontSize="11.5" fill="#e8f0ff">{shortDate(p.raw)}</text>
                <text x={x(i)} y={y(0) + 38} textAnchor="middle" fontSize="10.5" fill="#8fa3c7">{shortName(p.name)}</text>
                <title>{`${p.name}: ${p.score} (${formatDate(p.raw)})`}</title>
              </g>
            );
          })}

          <text x={PAD.l + innerW / 2} y={H - 6} textAnchor="middle" fontSize="11.5" fill="#74839f">Review date and candidate (oldest to newest)</text>
        </svg>
      </div>
    </div>
  );
}
