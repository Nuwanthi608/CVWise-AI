import axios from "axios";

// Backend address. Change it with VITE_API_URL in frontend/.env
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// The AI model can take up to ~90 seconds, so the review request gets a long timeout.
const client = axios.create({ baseURL: `${API_URL}/api`, timeout: 15000 });

// Turns any failed request into a short message that is safe to show to the user.
export function errorMessage(err) {
  if (err.response?.data?.message) return err.response.data.message;
  if (err.code === "ECONNABORTED") return "The request took too long. Please try again.";
  if (!err.response) return "Cannot reach the server. Check that the backend is running.";
  return "Something went wrong. Please try again.";
}

export const getHealth = () => client.get("/health").then((r) => r.data);
export const getStats = () => client.get("/reviews/stats").then((r) => r.data.stats);
export const listReviews = (page = 1, limit = 8) =>
  client.get("/reviews", { params: { page, limit } }).then((r) => r.data);
export const getReview = (id) => client.get(`/reviews/${id}`).then((r) => r.data.review);
export const deleteReview = (id) => client.delete(`/reviews/${id}`).then((r) => r.data);

export function createReview({ file, resumeText, candidateName, jobDescription, jobFile }) {
  let body;
  if (file || jobFile) {
    body = new FormData();
    if (file) body.append("resume", file);
    else body.append("resumeText", resumeText || "");
    if (jobFile) body.append("jobFile", jobFile);
    if (candidateName) body.append("candidateName", candidateName);
    if (jobDescription) body.append("jobDescription", jobDescription);
  } else {
    body = { resumeText, candidateName, jobDescription };
  }
  return client.post("/reviews", body, { timeout: 180000 }).then((r) => r.data.review);
}