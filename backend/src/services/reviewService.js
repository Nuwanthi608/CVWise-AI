const pool = require("../config/db");
const AppError = require("../utils/AppError");

const JSON_FIELDS = [
  "skills",
  "soft_skills",
  "qualifications",
  "strengths",
  "weaknesses",
  "improvements",
  "recommended_skills"
];

// MySQL returns JSON columns already parsed, MariaDB returns them as text.
// This makes both behave the same so the API always returns real arrays.
function parseJsonFields(row) {
  const out = { ...row };
  for (const field of JSON_FIELDS) {
    if (typeof out[field] === "string") {
      try {
        out[field] = JSON.parse(out[field]);
      } catch {
        out[field] = [];
      }
    }
    if (!Array.isArray(out[field])) out[field] = [];
  }
  return out;
}

async function getReviewById(id) {
  const [rows] = await pool.query("SELECT * FROM resume_reviews WHERE id = ?", [id]);
  if (rows.length === 0) {
    throw new AppError("Review not found.", 404);
  }
  return parseJsonFields(rows[0]);
}

// Real numbers for the dashboard. Nothing here is invented: an empty table gives zeros and nulls.
async function getStats() {
  const [[totals]] = await pool.query(
    `SELECT COUNT(*) AS total,
            ROUND(AVG(score), 1) AS average_score,
            MAX(score) AS highest_score,
            MIN(score) AS lowest_score
     FROM resume_reviews WHERE status = 'completed'`
  );
  const [recent] = await pool.query(
    `SELECT id, candidate_name, source_type, score, created_at
     FROM resume_reviews ORDER BY created_at DESC, id DESC LIMIT 5`
  );
  const [bands] = await pool.query(
    `SELECT CASE WHEN score >= 80 THEN 'excellent'
                 WHEN score >= 60 THEN 'good'
                 ELSE 'needs_work' END AS band,
            COUNT(*) AS count
     FROM resume_reviews WHERE status = 'completed' GROUP BY band`
  );
  const distribution = { excellent: 0, good: 0, needs_work: 0 };
  bands.forEach((b) => (distribution[b.band] = Number(b.count)));
  return {
    total: Number(totals.total),
    averageScore: totals.average_score === null ? null : Number(totals.average_score),
    highestScore: totals.highest_score,
    lowestScore: totals.lowest_score,
    distribution,
    recent
  };
}

// Saves the resume together with the AI analysis in one insert.
async function createReview({ candidateName, sourceType, originalFilename, resumeText, analysis }) {
  const [result] = await pool.query(
    `INSERT INTO resume_reviews
       (candidate_name, source_type, original_filename, status, resume_text,
        summary, skills, soft_skills, experience, qualifications, strengths,
        weaknesses, improvements, recommended_skills, score, score_explanation, model_used)
     VALUES (?, ?, ?, 'completed', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      candidateName || null,
      sourceType,
      originalFilename || null,
      resumeText,
      analysis.summary,
      JSON.stringify(analysis.skills),
      JSON.stringify(analysis.softSkills),
      analysis.experience,
      JSON.stringify(analysis.qualifications),
      JSON.stringify(analysis.strengths),
      JSON.stringify(analysis.weaknesses),
      JSON.stringify(analysis.improvements),
      JSON.stringify(analysis.recommendedSkills),
      analysis.score,
      analysis.scoreExplanation,
      analysis.model
    ]
  );
  return getReviewById(result.insertId);
}

// The list does not include the full resume text, to keep responses small.
async function listReviews({ page, limit }) {
  const offset = (page - 1) * limit;

  const [[{ total }]] = await pool.query("SELECT COUNT(*) AS total FROM resume_reviews");

  const [rows] = await pool.query(
    `SELECT id, candidate_name, source_type, original_filename, status, score, summary,
            CHAR_LENGTH(resume_text) AS resume_length, created_at
     FROM resume_reviews
     ORDER BY created_at DESC, id DESC
     LIMIT ? OFFSET ?`,
    [limit, offset]
  );

  return {
    reviews: rows,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
  };
}

async function deleteReview(id) {
  const [result] = await pool.query("DELETE FROM resume_reviews WHERE id = ?", [id]);
  if (result.affectedRows === 0) {
    throw new AppError("Review not found.", 404);
  }
}

module.exports = { createReview, listReviews, getReviewById, deleteReview, getStats };