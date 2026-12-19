// Cleans resume text: removes null bytes, normalises line breaks and extra spaces.
function cleanText(input) {
  return String(input || "")
    .replace(/\u0000/g, "")
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

module.exports = { cleanText };
