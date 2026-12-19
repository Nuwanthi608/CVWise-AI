const express = require("express");
const controller = require("../controllers/reviewController");
const uploadResume = require("../middleware/upload");
const validateId = require("../middleware/validateId");
const reviewLimiter = require("../middleware/rateLimiter");

const router = express.Router();

router.post("/", reviewLimiter, uploadResume, controller.createReview);
router.get("/", controller.listReviews);
router.get("/stats", controller.getStats);
router.get("/:id", validateId, controller.getReview);
router.delete("/:id", validateId, controller.deleteReview);

module.exports = router; 