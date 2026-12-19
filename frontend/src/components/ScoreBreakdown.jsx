import "../features.css";

// The five scoring criteria and their maximum points (same numbers the AI is told to use).
const CRITERIA = [
  { key: "clarity", label: "Clarity & structure", max: 20 },
  { key: "skills", label: "Skills", max: 25 },
  { key: "experience", label: "Experience & projects", max: 25 },
  { key: "achievements", label: "Achievements & impact", max: 20 },
  { key: "education", label: "Education & links", max: 10 },
];

// Horizontal bars: points earned out of the maximum for each criterion.
// Reviews saved before this feature have no breakdown, so nothing is drawn for them.
export default function ScoreBreakdown({ breakdown }) {
  if (!breakdown) return null;
  return (
    <ul className="bd-list" aria-label="Score breakdown by criterion">
      {CRITERIA.map((c) => {
        const value = Number(breakdown[c.key]) || 0;
        const pct = Math.round((value / c.max) * 100);
        const tone = pct >= 80 ? "high" : pct >= 55 ? "mid" : "low";
        return (
          <li key={c.key}>
            <div className="bd-top">
              <span>{c.label}</span>
              <strong>{value}<small> / {c.max}</small></strong>
            </div>
            <div className="bd-track" role="img" aria-label={`${c.label}: ${value} out of ${c.max}`}>
              <div className={`bd-fill ${tone}`} style={{ width: `${pct}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
