import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";

const Signup = () => {
  const [form, setForm]       = useState({ name: "", email: "", password: "", role: "" });
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate              = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.role) return setError("Please select your role");
    setLoading(true);
    try {
      await API.post("/auth/signup", form);
      setSuccess(true);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div style={{
        minHeight: "100vh", display: "flex", alignItems: "center",
        justifyContent: "center", background: "#F8F4EF", padding: "20px",
      }}>
        <div style={{
          background: "white", borderRadius: "20px", padding: "48px 40px",
          boxShadow: "0 8px 32px rgba(0,0,0,0.1)", maxWidth: "480px",
          width: "100%", textAlign: "center",
        }}>
          <div style={{ fontSize: "64px", marginBottom: "20px" }}>🎉</div>
          <h2 style={{
            fontSize: "28px", color: "#1A1A2E", marginBottom: "12px",
            fontFamily: "'Playfair Display', serif",
          }}>
            Account created successfully!
          </h2>
          <p style={{ color: "#4B5563", lineHeight: 1.7, marginBottom: "24px" }}>
            You can now log in and start using FoodShare right away.
          </p>

          <button
            onClick={() => navigate("/login/donor")}
            style={{
              background: "#2D6A4F", border: "none", color: "white",
              padding: "12px 24px", borderRadius: "10px", cursor: "pointer",
              fontWeight: 700, fontSize: "15px", fontFamily: "'Nunito', sans-serif",
              marginBottom: "12px",
            }}
          >
            Go to Login
          </button>

          <p style={{ marginTop: "12px", fontSize: "13px", color: "#9CA3AF" }}>
            Want to create another account?{" "}
            <button
              onClick={() => { setSuccess(false); setForm({ ...form, name: "", email: "", password: "", role: "" }); }}
              style={{
                background: "none", border: "none", color: "#E76F51",
                cursor: "pointer", fontWeight: 700, fontSize: "13px",
                fontFamily: "'Nunito', sans-serif",
              }}
            >
              Start over
            </button>
          </p>
        </div>
      </div>
    );
  }

  // ── Signup Form ─────────────────────────────────────────────
  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center",
      justifyContent: "center", background: "#F8F4EF", padding: "40px 20px",
    }}>
      <div style={{ width: "100%", maxWidth: "480px" }}>
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <Link to="/" style={{ textDecoration: "none" }}>
            <div style={{ fontSize: "40px", marginBottom: "8px" }}>🍱</div>
            <span style={{
              fontFamily: "'Playfair Display', serif", fontWeight: 700,
              fontSize: "24px", color: "#1B4332",
            }}>FoodShare</span>
          </Link>
          <h2 style={{ fontSize: "28px", marginTop: "16px", color: "#1A1A2E" }}>
            Create your account
          </h2>
          <p style={{ color: "#6B7280", fontSize: "14px", marginTop: "6px" }}>
            Create your account and start using FoodShare instantly
          </p>
        </div>

        <div style={{
          background: "white", borderRadius: "16px", padding: "32px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
        }}>
          {error && (
            <div style={{
              background: "#FEE2E2", color: "#991B1B", padding: "12px 14px",
              borderRadius: "8px", fontSize: "13px", marginBottom: "16px", fontWeight: 600,
            }}>
              ❌ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Name */}
            <div style={{ marginBottom: "16px" }}>
              <label style={{ display: "block", marginBottom: "6px", fontWeight: 600, fontSize: "14px" }}>
                Full Name
              </label>
              <input type="text" name="name" placeholder="Your full name"
                value={form.name} onChange={handleChange} required
                style={{ width: "100%", padding: "12px 16px", border: "2px solid #E5E7EB", borderRadius: "10px", fontSize: "14px", fontFamily: "'Nunito',sans-serif", outline: "none", boxSizing: "border-box" }}
              />
            </div>

            {/* Email */}
            <div style={{ marginBottom: "16px" }}>
              <label style={{ display: "block", marginBottom: "6px", fontWeight: 600, fontSize: "14px" }}>
                Email Address
              </label>
              <input type="email" name="email" placeholder="you@example.com"
                value={form.email} onChange={handleChange} required
                style={{ width: "100%", padding: "12px 16px", border: "2px solid #E5E7EB", borderRadius: "10px", fontSize: "14px", fontFamily: "'Nunito',sans-serif", outline: "none", boxSizing: "border-box" }}
              />
              <p style={{ fontSize: "11px", color: "#9CA3AF", marginTop: "4px" }}>
                📌 Use a valid email address for your account
              </p>
            </div>

            {/* Password */}
            <div style={{ marginBottom: "16px" }}>
              <label style={{ display: "block", marginBottom: "6px", fontWeight: 600, fontSize: "14px" }}>
                Password
              </label>
              <input type="password" name="password" placeholder="At least 6 characters"
                value={form.password} onChange={handleChange} required minLength={6}
                style={{ width: "100%", padding: "12px 16px", border: "2px solid #E5E7EB", borderRadius: "10px", fontSize: "14px", fontFamily: "'Nunito',sans-serif", outline: "none", boxSizing: "border-box" }}
              />
            </div>

            {/* Role Selection */}
            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", marginBottom: "10px", fontWeight: 600, fontSize: "14px" }}>
                I am a...
              </label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                {[
                  { value: "Donor", icon: "🤝", label: "Donor", desc: "I share food", color: "#2D6A4F", pale: "#D8F3DC" },
                  { value: "NGO",   icon: "🏢", label: "NGO",   desc: "I collect food", color: "#E76F51", pale: "#FCE8E3" },
                ].map((r) => (
                  <div
                    key={r.value}
                    onClick={() => setForm({ ...form, role: r.value })}
                    style={{
                      border: `2px solid ${form.role === r.value ? r.color : "#E5E7EB"}`,
                      borderRadius: "12px", padding: "16px", textAlign: "center",
                      cursor: "pointer",
                      background: form.role === r.value ? r.pale : "white",
                      transition: "all 0.2s",
                    }}
                  >
                    <div style={{ fontSize: "28px", marginBottom: "6px" }}>{r.icon}</div>
                    <div style={{ fontWeight: 700, color: r.color, fontSize: "15px" }}>{r.label}</div>
                    <div style={{ fontSize: "12px", color: "#6B7280", marginTop: "2px" }}>{r.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%", padding: "14px", border: "none", borderRadius: "10px",
                fontSize: "15px", fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
                fontFamily: "'Nunito',sans-serif",
                background: loading ? "#D1D5DB" : form.role === "NGO" ? "#E76F51" : "#2D6A4F",
                color: "white", transition: "background 0.2s",
              }}
            >
              {loading ? "Creating account..." : "Create Account →"}
            </button>
          </form>
        </div>

        <p style={{ textAlign: "center", marginTop: "20px", fontSize: "14px", color: "#6B7280" }}>
          Already have an account?{" "}
          <Link to="/login/donor" style={{ color: "#2D6A4F", fontWeight: 700 }}>Donor Login</Link>
          {" "}|{" "}
          <Link to="/login/ngo" style={{ color: "#E76F51", fontWeight: 700 }}>NGO Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;