import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

const AdminLogin = () => {
  const [form, setForm]       = useState({ email: "", password: "" });
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);
  const { login }             = useAuth();
  const navigate              = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      // No role sent — backend checks credentials only
      // Then we verify the returned role is Admin
      const res = await API.post("/auth/login", form);

      if (res.data.user.role !== "Admin") {
        setError("This account is not an Admin account.");
        setLoading(false);
        return;
      }

      login(res.data.user, res.data.token);
      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex" }}>

      {/* Left — dark panel */}
      <div style={{
        flex: 1,
        background: "linear-gradient(160deg, #0F172A 0%, #1E293B 60%, #334155 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "60px 48px",
        color: "white",
      }}>
        <div style={{ fontSize: "72px", marginBottom: "24px" }}>🛡️</div>
        <h1 style={{
          fontSize: "40px", marginBottom: "16px",
          textAlign: "center", lineHeight: 1.2,
          fontFamily: "'Playfair Display', serif",
        }}>
          Admin Portal
        </h1>
        <p style={{
          fontSize: "16px", opacity: 0.75, textAlign: "center",
          lineHeight: 1.7, maxWidth: "300px",
        }}>
          Restricted access. Only system administrators can log in here.
        </p>

        <div style={{
          marginTop: "48px", display: "flex",
          flexDirection: "column", gap: "14px", width: "100%", maxWidth: "280px",
        }}>
          {[
            { icon: "👥", text: "Manage all users" },
            { icon: "🍱", text: "View all donations" },
            { icon: "📋", text: "Monitor all requests" },
            { icon: "📊", text: "System statistics" },
            { icon: "🗑️", text: "Delete inactive records" },
          ].map((item) => (
            <div key={item.text} style={{
              display: "flex", alignItems: "center", gap: "12px",
              fontSize: "14px", opacity: 0.85,
              padding: "10px 14px", borderRadius: "8px",
              background: "rgba(255,255,255,0.06)",
            }}>
              <span style={{ fontSize: "18px" }}>{item.icon}</span>
              {item.text}
            </div>
          ))}
        </div>
      </div>

      {/* Right — login form */}
      <div style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "60px 48px",
        background: "#F8F4EF",
      }}>
        <div style={{ width: "100%", maxWidth: "400px" }}>

          {/* Back link */}
          <Link to="/" style={{
            textDecoration: "none", color: "#6B7280", fontSize: "14px",
            display: "flex", alignItems: "center", gap: "6px", marginBottom: "36px",
          }}>
            ← Back to Home
          </Link>

          {/* Title */}
          <div style={{ marginBottom: "32px" }}>
            <span style={{
              background: "#E2E8F0", color: "#475569",
              fontSize: "12px", fontWeight: 700, padding: "4px 12px",
              borderRadius: "20px", marginBottom: "12px", display: "inline-block",
              letterSpacing: "0.05em",
            }}>
              ADMIN LOGIN
            </span>
            <h2 style={{
              fontSize: "30px", color: "#1A1A2E",
              fontFamily: "'Playfair Display', serif",
            }}>
              Administrator Access
            </h2>
            <p style={{ color: "#6B7280", marginTop: "6px", fontSize: "14px" }}>
              Enter your admin credentials to continue
            </p>
          </div>

          {/* Error */}
          {error && (
            <div style={{
              background: "#FEE2E2", color: "#991B1B",
              padding: "12px 14px", borderRadius: "8px",
              fontSize: "13px", marginBottom: "16px", fontWeight: 600,
            }}>
              ❌ {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: "16px" }}>
              <label style={{
                display: "block", marginBottom: "6px",
                fontWeight: 600, fontSize: "14px", color: "#1A1A2E",
              }}>
                Admin Email
              </label>
              <input
                type="email"
                name="email"
                placeholder="admin@foodshare.com"
                value={form.email}
                onChange={handleChange}
                required
                style={{
                  width: "100%", padding: "12px 16px",
                  border: "2px solid #E5E7EB", borderRadius: "10px",
                  fontSize: "14px", fontFamily: "'Nunito', sans-serif",
                  outline: "none", background: "white", color: "#1A1A2E",
                  boxSizing: "border-box",
                }}
                onFocus={e => e.target.style.borderColor = "#475569"}
                onBlur={e  => e.target.style.borderColor = "#E5E7EB"}
              />
            </div>

            <div style={{ marginBottom: "24px" }}>
              <label style={{
                display: "block", marginBottom: "6px",
                fontWeight: 600, fontSize: "14px", color: "#1A1A2E",
              }}>
                Password
              </label>
              <input
                type="password"
                name="password"
                placeholder="Enter admin password"
                value={form.password}
                onChange={handleChange}
                required
                style={{
                  width: "100%", padding: "12px 16px",
                  border: "2px solid #E5E7EB", borderRadius: "10px",
                  fontSize: "14px", fontFamily: "'Nunito', sans-serif",
                  outline: "none", background: "white", color: "#1A1A2E",
                  boxSizing: "border-box",
                }}
                onFocus={e => e.target.style.borderColor = "#475569"}
                onBlur={e  => e.target.style.borderColor = "#E5E7EB"}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%", padding: "14px",
                border: "none", borderRadius: "10px",
                background: loading ? "#94A3B8" : "#1E293B",
                color: "white", fontSize: "16px", fontWeight: 700,
                cursor: loading ? "not-allowed" : "pointer",
                fontFamily: "'Nunito', sans-serif",
                transition: "background 0.2s",
              }}
            >
              {loading ? "Signing in..." : "🛡️ Login as Admin"}
            </button>
          </form>

         

          <p style={{ textAlign: "center", marginTop: "20px", fontSize: "13px", color: "#9CA3AF" }}>
            Not an admin?{" "}
            <Link to="/login/donor" style={{ color: "#2D6A4F", fontWeight: 700 }}>Donor</Link>
            {" "}·{" "}
            <Link to="/login/ngo" style={{ color: "#E76F51", fontWeight: 700 }}>NGO</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;