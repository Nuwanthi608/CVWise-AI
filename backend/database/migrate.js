// Safely creates or updates the resume_reviews table.
// Run from the backend folder: npm run db:migrate
// It never drops tables or deletes data. It only adds what is missing.

const pool = require("../src/config/db");

const CREATE_TABLE = `
  CREATE TABLE IF NOT EXISTS resume_reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    candidate_name VARCHAR(150) NULL,
    source_type ENUM('text','pdf') NOT NULL DEFAULT 'text',
    original_filename VARCHAR(255) NULL,
    status ENUM('pending','completed','failed') NOT NULL DEFAULT 'pending',
    resume_text LONGTEXT NOT NULL,
    summary TEXT NULL,
    skills JSON NULL,
    soft_skills JSON NULL,
    experience TEXT NULL,
    qualifications JSON NULL,
    strengths JSON NULL,
    weaknesses JSON NULL,
    improvements JSON NULL,
    recommended_skills JSON NULL,
    score INT NULL,
    score_explanation TEXT NULL,
    model_used VARCHAR(100) NULL,
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_created_at (created_at)
  ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
`;

// Columns added to an existing table only if they are missing
const NEW_COLUMNS = [
  { name: "source_type", ddl: "ENUM('text','pdf') NOT NULL DEFAULT 'text' AFTER candidate_name" },
  { name: "original_filename", ddl: "VARCHAR(255) NULL AFTER source_type" },
  { name: "status", ddl: "ENUM('pending','completed','failed') NOT NULL DEFAULT 'pending' AFTER original_filename" },
  { name: "summary", ddl: "TEXT NULL AFTER resume_text" },
  { name: "soft_skills", ddl: "JSON NULL AFTER skills" },
  { name: "weaknesses", ddl: "JSON NULL AFTER strengths" },
  { name: "recommended_skills", ddl: "JSON NULL AFTER improvements" },
  { name: "model_used", ddl: "VARCHAR(100) NULL AFTER score_explanation" },
  // Score breakdown (five criteria) and optional job advertisement matching
  { name: "score_breakdown", ddl: "JSON NULL AFTER score_explanation" },
  { name: "job_description", ddl: "TEXT NULL" },
  { name: "job_title", ddl: "VARCHAR(150) NULL" },
  { name: "match_score", ddl: "INT NULL" },
  { name: "match_summary", ddl: "TEXT NULL" },
  { name: "matched_requirements", ddl: "JSON NULL" },
  { name: "missing_requirements", ddl: "JSON NULL" },
  { name: "match_tips", ddl: "JSON NULL" }
];

async function migrate() {
  await pool.query(CREATE_TABLE);

  const [existing] = await pool.query(
    `SELECT COLUMN_NAME FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'resume_reviews'`
  );
  const have = new Set(existing.map((row) => row.COLUMN_NAME));

  for (const col of NEW_COLUMNS) {
    if (have.has(col.name)) {
      console.log(`- ${col.name}: already exists`);
    } else {
      await pool.query(`ALTER TABLE resume_reviews ADD COLUMN ${col.name} ${col.ddl}`);
      console.log(`+ ${col.name}: added`);
    }
  }

  const [idx] = await pool.query(
    `SELECT 1 FROM information_schema.STATISTICS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'resume_reviews' AND INDEX_NAME = 'idx_created_at'`
  );
  if (idx.length === 0) {
    await pool.query("ALTER TABLE resume_reviews ADD INDEX idx_created_at (created_at)");
    console.log("+ index idx_created_at: added");
  }

  console.log("Migration finished.");
}

migrate()
  .catch((err) => {
    console.error("Migration failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());