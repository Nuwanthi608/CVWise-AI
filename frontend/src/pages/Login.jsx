import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./auth.css";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/dashboard";

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.email || !form.password) {
      setError("Please enter your email and password.");
      return;
    }
    setSubmitting(true);
    try {
      await login(form);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || "Login failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cw-auth-wrap">
      <form className="cw-auth-card" onSubmit={onSubmit} noValidate>
        <h1>Welcome back</h1>
        <p className="cw-sub">Log in to continue to CVWise AI.</p>

        {error && <div className="cw-alert">{error}</div>}

        <label>
          Email
          <input
            type="email"
            name="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={onChange}
            autoComplete="email"
          />
        </label>

        <label>
          Password
          <div className="cw-pw">
            <input
              type={showPw ? "text" : "password"}
              name="password"
              placeholder="Your password"
              value={form.password}
              onChange={onChange}
              autoComplete="current-password"
            />
            <button type="button" onClick={() => setShowPw((s) => !s)}>
              {showPw ? "Hide" : "Show"}
            </button>
          </div>
        </label>

        <button className="cw-btn" disabled={submitting}>
          {submitting ? "Logging in..." : "Login"}
        </button>

        <p className="cw-switch">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </form>
    </div>
  );
}
