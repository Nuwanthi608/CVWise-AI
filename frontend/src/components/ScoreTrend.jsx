import { formatDate } from "../utils";
import "../features.css";

const W = 640;
const H = 240;
const PAD = { l: 40, r: 18, t: 16, b: 36 };
const GRID = [0, 20, 40, 60, 80, 100];

// Line chart of review scores over time. `reviews` needs score + created_at on each item.
export default function ScoreTrend({ reviews }) {
  const points = (Array.isArray(reviews) ? reviews : [])
    .map((r) => ({
      id: r.id,
      score: Number(r.score),
      raw: r.created_at,
      time: new Date(r.created_at).getTime(),
      name: r.candidate_name || "Unnamed candidate",
    }))
    .filter((p) => Number.isFinite(p.score) && Number.isFinite(p.time))
    .sort((a, b) => a.time - b.time)
    .slice(-12);

  if (points.length < 2) {
    return <p className="trend-empty">Add at least two reviews to see how your score changes over time.</p>;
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

  return (
    <div>
      <div className="trend-meta">
        <span>First: <strong>{first.score}</strong></span>
        <span>Latest: <strong>{last.score}</strong></span>
        <span className={`trend-change ${tone}`}>{change > 0 ? `+${change}` : change} points</span>
      </div>

      <svg
        className="trend-svg"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Score progress across ${points.length} reviews, from ${first.score} to ${last.score}`}
      >
        <defs>
          <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#34d399" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
          </linearGradient>
        </defs>

        {GRID.map((g) => (
          <g key={g}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(g)} y2={y(g)} stroke="#16291f" strokeWidth="1" />
            <text x={PAD.l - 8} y={y(g) + 4} textAnchor="end" fontSize="11" fill="#8ba598">{g}</text>
          </g>
        ))}

        <path d={area} fill="url(#trendFill)" />
        <path d={line} fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />

        {points.map((p, i) => (
          <g key={p.id ?? i}>
            <circle cx={x(i)} cy={y(p.score)} r="5" fill="#040806" stroke="#34d399" strokeWidth="2.5" />
            <title>{`${p.name}: ${p.score} (${formatDate(p.raw)})`}</title>
          </g>
        ))}

        <text x={PAD.l} y={H - 10} fontSize="11" fill="#8ba598">{formatDate(first.raw)}</text>
        <text x={W - PAD.r} y={H - 10} fontSize="11" fill="#8ba598" textAnchor="end">{formatDate(last.raw)}</text>
      </svg>
    </div>
  );
}