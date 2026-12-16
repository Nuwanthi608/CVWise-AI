const express = require("express");
const controller = require("../controllers/reviewController");
const uploadResume = require("../middleware/upload");
const validateId = require("../middleware/validateId");

const router = express.Router();

router.post("/", uploadResume, controller.createReview);
router.get("/", controller.listReviews);
router.get("/:id", validateId, controller.getReview);
router.delete("/:id", validateId, controller.deleteReview);

module.exports = router;