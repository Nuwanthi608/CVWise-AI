import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="container page">
      <div className="state">
        <h2>Page not found</h2>
        <p>The page you opened does not exist.</p>
        <Link to="/" className="btn btn-primary">Back to home</Link>
      </div>
    </div>
  );
}
