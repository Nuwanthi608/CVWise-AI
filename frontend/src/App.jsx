import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

// Backend address. Can be changed later with VITE_API_URL in frontend/.env
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const FEATURES = [
  {
    title: "Skills & Experience",
    text: "Automatically identifies the skills, experience and key qualifications in your resume.",
  },
  {
    title: "Strengths",
    text: "Highlights what makes your resume strong so you know what to keep.",
  },
  {
    title: "Improvement Tips",
    text: "Gives clear, practical suggestions to make your CV more effective.",
  },
  {
    title: "Review Score",
    text: "A simple score with an explanation of how it was calculated.",
  },
];

const STEPS = [
  { title: "Paste your resume", text: "Add your resume text to the review form." },
  { title: "AI reviews it", text: "The backend sends it securely to the AI service." },
  { title: "Get your report", text: "See skills, strengths, tips and your score." },
  { title: "Review history", text: "Every review is saved so you can open it again." },
];

const STATUS_TEXT = {
  checking: "Checking server...",
  online: "Backend & database connected",
  offline: "Backend not reachable",
};

function App() {
  const [status, setStatus] = useState("checking");

  // Ask the backend health endpoint whether the server and MySQL are working
  useEffect(() => {
    let cancelled = false;

    axios
      .get(`${API_URL}/api/health`, { timeout: 5000 })
      .then((res) => {
        if (!cancelled) setStatus(res.data.success ? "online" : "offline");
      })
      .catch(() => {
        if (!cancelled) setStatus("offline");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="app">
      <header className="navbar">
        <div className="navbar-inner">
          <span className="logo">CVWise AI</span>
          <nav className="nav-links">
            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero">
          <p className="tagline">SMARTER RESUME ANALYSIS</p>

          <h1>
            Make Your Resume
            <br />
            <span>Stand Out with AI</span>
          </h1>

          <p className="description">
            Analyze your resume, identify your skills, discover your strengths
            and get AI-powered suggestions to improve your CV.
          </p>

          {/* Will link to the review form once it is built */}
          <a className="start-button" href="#how-it-works">
            See How It Works
          </a>

          <div>
            <span className={`status ${status}`} role="status">
              <span className="status-dot" />
              {STATUS_TEXT[status]}
            </span>
          </div>
        </section>

        <section className="section" id="features">
          <div className="container">
            <h2 className="section-title">What CVWise AI does</h2>
            <p className="section-sub">Everything you need to improve your resume.</p>
            <div className="grid">
              {FEATURES.map((f) => (
                <article className="card" key={f.title}>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section alt" id="how-it-works">
          <div className="container">
            <h2 className="section-title">How it works</h2>
            <p className="section-sub">Four simple steps from resume to feedback.</p>
            <div className="grid">
              {STEPS.map((s, i) => (
                <article className="card" key={s.title}>
                  <div className="step-number">{i + 1}</div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        CVWise AI &middot; Britishway &amp; Emika Exo.One practical assignment
      </footer>
    </div>
  );
}

export default App;