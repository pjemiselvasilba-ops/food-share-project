import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

const NGOLogin = () => {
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
      const res = await API.post("/auth/login", { ...form, role: "NGO" });
      login(res.data.user, res.data.token);
      navigate("/ngo/available-food");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex" }}>
      {/* Right: orange/terracotta panel (swapped side for visual difference) */}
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
              background: "var(--terra-pale)", color: "var(--terra-dark)",
              fontSize: "12px", fontWeight: 700, padding: "4px 12px", borderRadius: "20px",
              marginBottom: "12px", display: "inline-block",
            }}>NGO LOGIN</span>
            <h2 style={{ fontSize: "32px", color: "var(--text)" }}>Welcome back</h2>
            <p style={{ color: "var(--muted)", marginTop: "6px", fontSize: "14px" }}>
              Sign in to your NGO account
            </p>
          </div>

          {error && <div className="error-msg">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email" name="email" placeholder="ngo@organization.org"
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
              className="btn-terra"
              disabled={loading}
              style={{ width: "100%", marginTop: "8px", padding: "14px", fontSize: "16px" }}
            >
              {loading ? "Signing in..." : "Login as NGO"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: "24px", fontSize: "14px", color: "var(--muted)" }}>
            Don't have an account?{" "}
            <Link to="/signup" style={{ color: "var(--terra)", fontWeight: 700 }}>
              Register here
            </Link>
          </p>
          <p style={{ textAlign: "center", marginTop: "12px", fontSize: "14px", color: "var(--muted)" }}>
            Are you a Donor?{" "}
            <Link to="/login/donor" style={{ color: "var(--green-mid)", fontWeight: 700 }}>
              Donor Login →
            </Link>
          </p>
        </div>
      </div>

      {/* Left terracotta panel */}
      <div style={{
        flex: 1,
        background: "linear-gradient(160deg, #8B2500 0%, #C45E3E 50%, #E76F51 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "60px 48px",
        color: "white",
      }}>
        <div style={{ fontSize: "72px", marginBottom: "24px" }}>🏢</div>
        <h1 style={{ fontSize: "42px", marginBottom: "16px", textAlign: "center", lineHeight: 1.2 }}>
          NGO Portal
        </h1>
        <p style={{ fontSize: "17px", opacity: 0.85, textAlign: "center", lineHeight: 1.7, maxWidth: "320px" }}>
          Bridge the gap between surplus food and people in need. Log in to find and collect donations.
        </p>
        <div style={{ marginTop: "48px", display: "flex", flexDirection: "column", gap: "16px" }}>
          {["Browse available food nearby", "Request donations instantly", "Track collection history"].map((t) => (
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
    </div>
  );
};

export default NGOLogin;
