import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./auth.css";

const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = "Enter your full name.";
    if (!emailOk(form.email)) e.email = "Enter a valid email address.";
    if (form.password.length < 6) e.password = "Password must be at least 6 characters.";
    if (form.confirm !== form.password) e.confirm = "Passwords do not match.";
    return e;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    const v = validate();
    setErrors(v);
    if (Object.keys(v).length) return;

    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setServerError(err.message || "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cw-auth-wrap">
      <form className="cw-auth-card" onSubmit={onSubmit} noValidate>
        <h1>Create your account</h1>
        <p className="cw-sub">Start improving your resume in minutes.</p>

        {serverError && <div className="cw-alert">{serverError}</div>}

        <label>
          Full name
          <input name="name" placeholder="Your name" value={form.name} onChange={onChange} />
          {errors.name && <span className="cw-err">{errors.name}</span>}
        </label>

        <label>
          Email
          <input
            type="email"
            name="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={onChange}
          />
          {errors.email && <span className="cw-err">{errors.email}</span>}
        </label>

        <label>
          Password
          <input
            type="password"
            name="password"
            placeholder="At least 6 characters"
            value={form.password}
            onChange={onChange}
          />
          {errors.password && <span className="cw-err">{errors.password}</span>}
        </label>

        <label>
          Confirm password
          <input
            type="password"
            name="confirm"
            placeholder="Repeat password"
            value={form.confirm}
            onChange={onChange}
          />
          {errors.confirm && <span className="cw-err">{errors.confirm}</span>}
        </label>

        <button className="cw-btn" disabled={submitting}>
          {submitting ? "Creating account..." : "Create account"}
        </button>

        <p className="cw-switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
}
