import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Redirect already logged-in users.
  // FIX: navigate() must not be called directly in the render body — React
  // Router forbids updating a route/component while another component is
  // still rendering ("Cannot update a component while rendering a different
  // component"). Wrapping it in useEffect makes it run AFTER render instead.
  useEffect(() => {
    if (!user) return;
    if (user.role === "Donor") navigate("/donor/my-donations", { replace: true });
    else if (user.role === "NGO") navigate("/ngo/available-food", { replace: true });
    else if (user.role === "Admin") navigate("/admin/dashboard", { replace: true });
  }, [user, navigate]);

  // While the redirect effect above is about to kick in, render nothing
  // instead of flashing the landing page for a logged-in user.
  if (user) return null;

  return (
    <div style={{ minHeight: "100vh", background: "#F8F4EF" }}>

      {/* ── Hero ── */}
      <div style={{
        background: "linear-gradient(135deg, #1B4332 0%, #2D6A4F 60%, #52B788 100%)",
        padding: "80px 32px 100px",
        textAlign: "center",
        color: "white",
      }}>
        <div style={{ fontSize: "56px", marginBottom: "16px" }}>🍱</div>
        <h1 style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: "52px", marginBottom: "16px", lineHeight: 1.1,
        }}>
          FoodShare
        </h1>
        <p style={{
          fontSize: "18px", opacity: 0.85, maxWidth: "500px",
          margin: "0 auto 40px", lineHeight: 1.7,
        }}>
          Connecting food donors with NGOs to reduce waste and fight hunger — one meal at a time.
        </p>
        <button
          onClick={() => navigate("/signup")}
          style={{
            background: "#E76F51", color: "white", border: "none",
            padding: "14px 36px", borderRadius: "12px", fontSize: "16px",
            fontWeight: 700, cursor: "pointer", fontFamily: "'Nunito', sans-serif",
            boxShadow: "0 4px 16px rgba(231,111,81,0.4)",
          }}
        >
          Get Started — It's Free
        </button>
      </div>

      {/* ── Portal Cards ── */}
      <div style={{ maxWidth: "960px", margin: "-50px auto 0", padding: "0 24px 60px" }}>

        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <h2 style={{
            fontSize: "26px", color: "#1A1A2E", marginBottom: "6px",
            fontFamily: "'Playfair Display', serif",
          }}>
            Already have an account?
          </h2>
          <p style={{ color: "#6B7280", fontSize: "14px" }}>Choose your portal to sign in</p>
        </div>

        {/* Donor + NGO cards */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "16px" }}>

          {/* Donor */}
          <div
            onClick={() => navigate("/login/donor")}
            style={{
              background: "white", borderRadius: "20px", padding: "36px 28px",
              textAlign: "center", boxShadow: "0 8px 28px rgba(0,0,0,0.09)",
              cursor: "pointer", border: "3px solid transparent", transition: "all 0.25s",
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = "#2D6A4F"}
            onMouseLeave={e => e.currentTarget.style.borderColor = "transparent"}
          >
            <div style={{ fontSize: "52px", marginBottom: "14px" }}>🤝</div>
            <h3 style={{
              fontSize: "24px", color: "#1B4332", marginBottom: "8px",
              fontFamily: "'Playfair Display', serif",
            }}>Donor Portal</h3>
            <p style={{ color: "#6B7280", fontSize: "13px", lineHeight: 1.6, marginBottom: "24px" }}>
              Share surplus food, track your donations, and see who you've helped.
            </p>
            <div style={{
              background: "#2D6A4F", color: "white",
              padding: "11px 28px", borderRadius: "10px",
              fontSize: "14px", fontWeight: 700, display: "inline-block",
            }}>
              Login as Donor →
            </div>
          </div>

          {/* NGO */}
          <div
            onClick={() => navigate("/login/ngo")}
            style={{
              background: "white", borderRadius: "20px", padding: "36px 28px",
              textAlign: "center", boxShadow: "0 8px 28px rgba(0,0,0,0.09)",
              cursor: "pointer", border: "3px solid transparent", transition: "all 0.25s",
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = "#E76F51"}
            onMouseLeave={e => e.currentTarget.style.borderColor = "transparent"}
          >
            <div style={{ fontSize: "52px", marginBottom: "14px" }}>🏢</div>
            <h3 style={{
              fontSize: "24px", color: "#C45E3E", marginBottom: "8px",
              fontFamily: "'Playfair Display', serif",
            }}>NGO Portal</h3>
            <p style={{ color: "#6B7280", fontSize: "13px", lineHeight: 1.6, marginBottom: "24px" }}>
              Browse available food donations, request what you need, and feed more people.
            </p>
            <div style={{
              background: "#E76F51", color: "white",
              padding: "11px 28px", borderRadius: "10px",
              fontSize: "14px", fontWeight: 700, display: "inline-block",
            }}>
              Login as NGO →
            </div>
          </div>
        </div>

        {/* ── Admin Login Card ── small, below the two main cards ── */}
        <div
          onClick={() => navigate("/login/admin")}
          style={{
            background: "white", borderRadius: "14px",
            padding: "20px 28px", boxShadow: "0 4px 16px rgba(0,0,0,0.07)",
            cursor: "pointer", border: "2px solid transparent",
            transition: "all 0.25s", display: "flex",
            alignItems: "center", justifyContent: "space-between",
          }}
          onMouseEnter={e => e.currentTarget.style.borderColor = "#334155"}
          onMouseLeave={e => e.currentTarget.style.borderColor = "transparent"}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div style={{
              fontSize: "28px", width: "52px", height: "52px",
              background: "#F1F5F9", borderRadius: "12px",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>🛡️</div>
            <div>
              <div style={{ fontWeight: 700, color: "#1E293B", fontSize: "15px" }}>
                Admin Portal
              </div>
              <div style={{ color: "#94A3B8", fontSize: "13px", marginTop: "2px" }}>
                System administrators only
              </div>
            </div>
          </div>
          <div style={{
            background: "#1E293B", color: "white",
            padding: "9px 20px", borderRadius: "8px",
            fontSize: "13px", fontWeight: 700, whiteSpace: "nowrap",
          }}>
            Admin Login →
          </div>
        </div>

        {/* ── Stats strip ── */}
        <div style={{
          display: "grid", gridTemplateColumns: "repeat(3, 1fr)",
          gap: "16px", marginTop: "40px",
        }}>
          {[
            { icon: "🍽️", label: "Meals Shared",  value: "10,000+" },
            { icon: "🏢", label: "NGOs Partnered", value: "200+"    },
            { icon: "🌍", label: "Waste Reduced",  value: "5 Tonnes" },
          ].map((s) => (
            <div key={s.label} style={{
              background: "white", borderRadius: "14px", padding: "20px",
              textAlign: "center", boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
            }}>
              <div style={{ fontSize: "28px", marginBottom: "8px" }}>{s.icon}</div>
              <div style={{ fontSize: "22px", fontWeight: 800, color: "#2D6A4F" }}>{s.value}</div>
              <div style={{ fontSize: "13px", color: "#6B7280", marginTop: "4px" }}>{s.label}</div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};

export default Home;