const reviewService = require("../services/reviewService");
const { extractTextFromPdf } = require("../services/pdfService");
const { analyzeResume } = require("../services/aiService");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");
const { cleanText } = require("../utils/text");

const MIN_LENGTH = 100;
const MAX_LENGTH = 20000;

// POST /api/reviews  (JSON with resumeText, or multipart form with a PDF in "resume")
const createReview = asyncHandler(async (req, res) => {
  const body = req.body || {};
  const file = req.file;
  const pastedText = typeof body.resumeText === "string" ? body.resumeText : "";
  const candidateName =
    typeof body.candidateName === "string" ? body.candidateName.trim().slice(0, 150) : "";

  if (file && pastedText.trim()) {
    throw new AppError("Send either a PDF file or pasted text, not both.", 400);
  }
  if (!file && !pastedText.trim()) {
    throw new AppError("Resume is required. Upload a PDF or paste the resume text.", 400);
  }

  let resumeText;
  let sourceType;
  let originalFilename = null;

  if (file) {
    const { text } = await extractTextFromPdf(file.buffer);
    resumeText = text;
    sourceType = "pdf";
    originalFilename = file.originalname.slice(0, 255);
  } else {
    resumeText = cleanText(pastedText);
    sourceType = "text";
  }

  if (resumeText.length < MIN_LENGTH) {
    throw new AppError(
      `Resume text is too short. Please provide at least ${MIN_LENGTH} characters.`,
      400
    );
  }
  if (resumeText.length > MAX_LENGTH) {
    throw new AppError(`Resume text is too long. The maximum is ${MAX_LENGTH} characters.`, 400);
  }

  // Real AI analysis. If this fails, nothing is saved and the user sees a clear error.
  const analysis = await analyzeResume(resumeText);

  const review = await reviewService.createReview({
    candidateName: candidateName || analysis.candidateName,
    sourceType,
    originalFilename,
    resumeText,
    analysis
  });

  res.status(201).json({
    success: true,
    message: "Resume reviewed and saved.",
    review
  });
});

// GET /api/reviews?page=1&limit=10
const listReviews = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));

  const result = await reviewService.listReviews({ page, limit });
  res.json({ success: true, ...result });
});

// GET /api/reviews/stats
const getStats = asyncHandler(async (req, res) => {
  const stats = await reviewService.getStats();
  res.json({ success: true, stats });
});

// GET /api/reviews/:id
const getReview = asyncHandler(async (req, res) => {
  const review = await reviewService.getReviewById(req.reviewId);
  res.json({ success: true, review });
});

// DELETE /api/reviews/:id
const deleteReview = asyncHandler(async (req, res) => {
  await reviewService.deleteReview(req.reviewId);
  res.json({ success: true, message: "Review deleted." });
});

module.exports = { createReview, listReviews, getReview, deleteReview, getStats };