export const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export const formatDateTime = (value) =>
  new Date(value).toLocaleString("en-GB", {
    day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  });

export const formatSize = (bytes) =>
  bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

// Job match bands (match_score is 0-100)
export function matchBand(score) {
  if (score >= 80) return { key: "strong", label: "Strong match" };
  if (score >= 50) return { key: "partial", label: "Partial match" };
  return { key: "weak", label: "Weak match" };
}

// Score bands used for colour and wording everywhere in the app
export function scoreBand(score) {
  if (score >= 80) return { key: "excellent", label: "Excellent" };
  if (score >= 60) return { key: "good", label: "Good" };
  return { key: "needs-work", label: "Needs work" };
}
