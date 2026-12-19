const path = require("path");
const multer = require("multer");
const AppError = require("../utils/AppError");

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

// memoryStorage keeps the PDF in RAM only. Nothing is written to disk,
// so there are no leftover or duplicate files to clean up.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
  fileFilter: (req, file, cb) => {
    const isPdfType = file.mimetype === "application/pdf";
    const isPdfName = path.extname(file.originalname).toLowerCase() === ".pdf";
    if (!isPdfType || !isPdfName) {
      return cb(new AppError("Only PDF files are allowed.", 400));
    }
    cb(null, true);
  }
});

// The PDF must be sent in a form field named "resume"
module.exports = upload.single("resume");
module.exports.MAX_FILE_SIZE = MAX_FILE_SIZE;