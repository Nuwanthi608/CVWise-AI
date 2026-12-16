// Importing the library file directly avoids a known pdf-parse bug where
// the package index tries to read a test PDF when loaded.
const pdfParse = require("pdf-parse/lib/pdf-parse.js");
const AppError = require("../utils/AppError");
const { cleanText } = require("../utils/text");

async function extractTextFromPdf(buffer) {
  if (!buffer || buffer.length === 0) {
    throw new AppError("The uploaded file is empty.", 400);
  }

  // Every real PDF starts with "%PDF-". This catches files that were
  // renamed to .pdf but are really something else.
  if (buffer.subarray(0, 5).toString("latin1") !== "%PDF-") {
    throw new AppError("The uploaded file is not a valid PDF.", 400);
  }

  let parsed;
  try {
    parsed = await pdfParse(buffer);
  } catch (err) {
    throw new AppError(
      "Could not read this PDF. It may be corrupted or password-protected.",
      422
    );
  }

  const text = cleanText(parsed.text);
  if (!text) {
    throw new AppError(
      "No readable text found in this PDF. It may be a scanned image. Please paste the resume text instead.",
      422
    );
  }

  return { text, pages: parsed.numpages };
}

module.exports = { extractTextFromPdf };