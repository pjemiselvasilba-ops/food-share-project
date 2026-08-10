import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

const DonorLogin = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await API.post("/auth/login", { ...form, role: "Donor" });
      login(res.data.user, res.data.token);
      navigate("/donor/my-donations");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex" }}>
      {/* Left green panel */}
      <div style={{
        flex: 1,
        background: "linear-gradient(160deg, #1B4332 0%, #2D6A4F 50%, #52B788 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "60px 48px",
        color: "white",
      }}>
        <div style={{ fontSize: "72px", marginBottom: "24px" }}>🤝</div>
        <h1 style={{ fontSize: "42px", marginBottom: "16px", textAlign: "center", lineHeight: 1.2 }}>
          Donor Portal
        </h1>
        <p style={{ fontSize: "17px", opacity: 0.85, textAlign: "center", lineHeight: 1.7, maxWidth: "320px" }}>
          Your generosity feeds families. Log in to manage your food donations and track their impact.
        </p>
        <div style={{ marginTop: "48px", display: "flex", flexDirection: "column", gap: "16px" }}>
          {["Add surplus food listings", "Track donation status", "See collection confirmations"].map((t) => (
            <div key={t} style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "14px", opacity: 0.9 }}>
              <span style={{
                background: "rgba(255,255,255,0.2)", borderRadius: "50%",
                width: "22px", height: "22px", display: "flex", alignItems: "center",
                justifyContent: "center", fontSize: "12px", flexShrink: 0,
              }}>✓</span>
              {t}
            </div>
          ))}
        </div>
      </div>

      {/* Right login form */}
      <div style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "60px 48px",
        background: "var(--bg)",
      }}>
        <div style={{ width: "100%", maxWidth: "400px" }}>
          <Link to="/" style={{ textDecoration: "none", color: "var(--muted)", fontSize: "14px", display: "flex", alignItems: "center", gap: "6px", marginBottom: "32px" }}>
            ← Back to Home
          </Link>

          <div style={{ marginBottom: "32px" }}>
            <span style={{
              background: "var(--green-pale)", color: "var(--green-dark)",
              fontSize: "12px", fontWeight: 700, padding: "4px 12px", borderRadius: "20px",
              marginBottom: "12px", display: "inline-block",
            }}>DONOR LOGIN</span>
            <h2 style={{ fontSize: "32px", color: "var(--text)" }}>Welcome back</h2>
            <p style={{ color: "var(--muted)", marginTop: "6px", fontSize: "14px" }}>
              Sign in to your donor account
            </p>
          </div>

          {error && <div className="error-msg">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email" name="email" placeholder="you@example.com"
                value={form.email} onChange={handleChange} required
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password" name="password" placeholder="Enter your password"
                value={form.password} onChange={handleChange} required
              />
            </div>

            <button
              type="submit"
              className="btn-green"
              disabled={loading}
              style={{ width: "100%", marginTop: "8px", padding: "14px", fontSize: "16px" }}
            >
              {loading ? "Signing in..." : "Login as Donor"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: "24px", fontSize: "14px", color: "var(--muted)" }}>
            Don't have an account?{" "}
            <Link to="/signup" style={{ color: "var(--green-mid)", fontWeight: 700 }}>
              Register here
            </Link>
          </p>
          <p style={{ textAlign: "center", marginTop: "12px", fontSize: "14px", color: "var(--muted)" }}>
            Are you an NGO?{" "}
            <Link to="/login/ngo" style={{ color: "var(--terra)", fontWeight: 700 }}>
              NGO Login →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default DonorLogin;
