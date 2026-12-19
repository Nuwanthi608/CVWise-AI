import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <strong>CVWise AI</strong>
          <p>AI resume reviews with a score, strengths and practical fixes.</p>
        </div>
        <nav className="footer-links">
          <Link to="/review">Review a resume</Link>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/history">History</Link>
        </nav>
        <p className="footer-note">Built for the Britishway &amp; Emika Exo.One practical assignment.</p>
      </div>
    </footer>
  );
}
