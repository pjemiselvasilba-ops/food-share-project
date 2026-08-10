import React from "react";
import { useNavigate } from "react-router-dom";

const EmailVerified = () => {
  const navigate = useNavigate();

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center",
      justifyContent: "center", background: "#F8F4EF", padding: "20px",
    }}>
      <div style={{
        background: "white", borderRadius: "20px", padding: "52px 44px",
        boxShadow: "0 8px 32px rgba(0,0,0,0.1)", maxWidth: "460px",
        width: "100%", textAlign: "center",
      }}>
        {/* Success animation */}
        <div style={{
          width: "88px", height: "88px", borderRadius: "50%",
          background: "#D8F3DC", display: "flex", alignItems: "center",
          justifyContent: "center", margin: "0 auto 24px",
          fontSize: "44px",
        }}>
          ✅
        </div>

        <h2 style={{
          fontSize: "28px", color: "#1A1A2E", marginBottom: "12px",
          fontFamily: "'Playfair Display', serif",
        }}>
          Email Verified!
        </h2>

        <p style={{ color: "#4B5563", lineHeight: 1.7, marginBottom: "8px" }}>
          Your account has been successfully activated.
        </p>
        <p style={{ color: "#4B5563", lineHeight: 1.7, marginBottom: "32px" }}>
          You can now login to <strong>FoodShare</strong> and start sharing or requesting food. 🍱
        </p>

        {/* Login buttons */}
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <button
            onClick={() => navigate("/login/donor")}
            style={{
              padding: "13px", border: "none", borderRadius: "10px",
              background: "#2D6A4F", color: "white", fontSize: "15px",
              fontWeight: 700, cursor: "pointer", fontFamily: "'Nunito',sans-serif",
            }}
          >
            🤝 Login as Donor
          </button>
          <button
            onClick={() => navigate("/login/ngo")}
            style={{
              padding: "13px", border: "none", borderRadius: "10px",
              background: "#E76F51", color: "white", fontSize: "15px",
              fontWeight: 700, cursor: "pointer", fontFamily: "'Nunito',sans-serif",
            }}
          >
            🏢 Login as NGO
          </button>
        </div>

        <p style={{ marginTop: "24px", fontSize: "13px", color: "#9CA3AF" }}>
          🍱 FoodShare — Reducing food waste, one meal at a time
        </p>
      </div>
    </div>
  );
};

export default EmailVerified;