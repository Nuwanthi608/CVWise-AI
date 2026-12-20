
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import { getHealth } from "../api";
import HeroArt from "../components/HeroArt";

const FEATURES = [
  {
    icon: "list",
    title: "Skills and experience",
    text: "Pulls out technical skills, soft skills, work history and qualifications from your actual resume.",
  },
  {
    icon: "check",
    title: "Strengths and gaps",
    text: "Shows what already works and which weaknesses or missing details are costing you interviews.",
  },
  {
    icon: "bolt",
    title: "Practical fixes",
    text: "Specific changes you can make today, plus skills worth learning for your target roles.",
  },
  {
    icon: "target",
    title: "Score with reasons",
    text: "A score out of 100 and a written explanation of how each part of your resume contributed.",
  },
];

const STEPS = [
  {
    title: "Add your resume",
    text: "Drop in a PDF or paste the text.",
  },
  {
    title: "AI reviews it",
    text: "Your backend sends the text securely to the AI service.",
  },
  {
    title: "Read your report",
    text: "Skills, strengths, weaknesses, fixes and a score.",
  },
  {
    title: "Come back later",
    text: "Every review is saved, so you can reopen it or delete it.",
  },
];

const BENEFITS = [
  "Feedback based on what your resume actually says, not a generic checklist",
  "Reviews saved to a database, so nothing is lost when you refresh",
  "API keys stay on the server and are never sent to your browser",
  "Works with PDF uploads or plain pasted text",
];

const FAQS = [
  { q: "What can I upload?", a: "Drop in a PDF or paste your resume text." },
  { q: "What is the job match check?", a: "Add a job advertisement and CVWise AI shows how well your resume matches it, with what you met and what is missing." },
  { q: "Are my reviews saved?", a: "Yes. Every review is saved to your account, so you can reopen it later or delete it." },
  { q: "What if the AI service is down?", a: "You see an error. CVWise AI never shows made-up feedback." },
];

const STATUS = {
  checking: "Checking server",
  online: "Backend and database connected",
  offline: "Backend not reachable",
};

export default function Landing() {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    let cancelled = false;

    getHealth()
      .then((d) => !cancelled && setStatus(d.success ? "online" : "offline"))
      .catch(() => !cancelled && setStatus("offline"));

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      {/* Premium AI Hero */}
      <section className="hero cv-premium-hero">
        <div className="hero-glow" aria-hidden="true" />

        <div className="cv-hero-bg" aria-hidden="true" />

        <div className="container hero-grid">
          <div className="hero-text">
            <span className={`pill pill-${status}`} role="status">
              <span className="dot" />
              {STATUS[status]}
            </span>

            <h1>
              A sharper resume,
              <br />
              <span className="grad">reviewed by AI</span>
            </h1>

            <p className="lead">
              Upload your resume and get an honest score, your strengths and
              weaknesses, and clear steps to improve it. Add a job advertisement
              to see how well you match it.
            </p>

            <div className="hero-actions">
              <Link to="/review" className="btn btn-primary btn-lg">
                Get started <Icon name="arrow" size={18} />
              </Link>

              <a
                href="#how-it-works"
                className="btn btn-outline btn-lg"
              >
                See how it works
              </a>
            </div>

            <ul className="hero-facts">
              <li>
                <Icon name="file" size={18} />
                PDF or pasted text
              </li>
              <li>
                <Icon name="briefcase" size={18} />
                Job match check
              </li>
              <li>
                <Icon name="target" size={18} />
                Scored out of 100
              </li>
              <li>
                <Icon name="db" size={18} />
                Every review saved
              </li>
            </ul>
          </div>

          {/* Existing AI resume illustration */}
          <div className="hero-art cv-hero-art">
            <HeroArt />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section" id="features">
        <div className="container">
          <div className="section-head">
            <h2>Everything in one report</h2>
            <p>
              Each review covers the parts a recruiter looks at first.
            </p>
          </div>

          <div className="grid grid-4">
            {FEATURES.map((f) => (
              <article className="card feature" key={f.title}>
                <span className="icon-box">
                  <Icon name={f.icon} />
                </span>

                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </article>
            ))}
          </div>

          {/* Additional CTA */}
          <div className="cv-feature-cta">
            <a
              href="#how-it-works"
              className="btn btn-outline btn-lg"
            >
              Explore how CVWise AI works
              <Icon name="arrow" size={18} />
            </a>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section section-alt" id="how-it-works">
        <div className="container">
          <div className="section-head">
            <h2>How it works</h2>
            <p>Four steps from upload to feedback.</p>
          </div>

          <ol className="steps">
            {STEPS.map((s, i) => (
              <li className="step" key={s.title}>
                <span className="step-num">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Benefits */}
      <section className="section" id="benefits">
        <div className="container split">
          <div>
            <h2>Built to be trusted</h2>

            <p className="muted">
              CVWise AI shows only what the AI actually returned. If the AI
              service is down, you see an error, never made-up feedback.
            </p>

            <Link to="/review" className="btn btn-primary">
              Review my resume
            </Link>
          </div>

          <ul className="benefit-list">
            {BENEFITS.map((b) => (
              <li key={b}>
                <span className="tick">
                  <Icon name="check" size={16} />
                </span>
                {b}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="section section-alt" id="faq">
        <div className="container faq-wrap">
          <div className="section-head">
            <h2>Frequently asked questions</h2>
            <p>Quick answers before you start.</p>
          </div>
          <div className="faq-list">
            {FAQS.map((f) => (
              <details className="faq-item" key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
