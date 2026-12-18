const pool = require("../config/db");
const AppError = require("../utils/AppError");

async function getReviewById(id) {
  const [rows] = await pool.query("SELECT * FROM resume_reviews WHERE id = ?", [id]);
  if (rows.length === 0) {
    throw new AppError("Review not found.", 404);
  }
  return rows[0];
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

module.exports = { createReview, listReviews, getReviewById, deleteReview };