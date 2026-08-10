import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

const ExpiryAlert = () => {
  const { user } = useAuth();
  const navigate  = useNavigate();
  const [foods, setFoods]       = useState([]);
  const [visible, setVisible]   = useState(true);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    // Only fetch for NGO users
    if (user?.role !== "NGO") return;

    const fetchExpiring = async () => {
      try {
        const res = await API.get("/requests/expiring");
        if (res.data.foods.length > 0) setFoods(res.data.foods);
      } catch { /* silent — don't break the page */ }
    };

    fetchExpiring();
    // Re-check every 5 minutes
    const interval = setInterval(fetchExpiring, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [user]);

  // Don't show if not NGO, no expiring food, or dismissed
  if (user?.role !== "NGO" || foods.length === 0 || !visible) return null;

  const timeLeft = (expiry) => {
    const diff = new Date(expiry) - new Date();
    const h    = Math.floor(diff / 3600000);
    const m    = Math.floor((diff % 3600000) / 60000);
    if (h > 0) return `${h}h ${m}m`;
    return `${m} min`;
  };

  return (
    <div style={{
      background:  "linear-gradient(135deg, #92400E, #B45309)",
      color:       "white",
      padding:     expanded ? "0" : "12px 20px",
      position:    "sticky",
      top:         "64px",       // below navbar
      zIndex:      90,
      boxShadow:   "0 2px 12px rgba(0,0,0,0.15)",
      overflow:    "hidden",
      transition:  "all 0.3s ease",
    }}>

      {/* ── Collapsed bar ── */}
      {!expanded && (
        <div style={{
          display: "flex", alignItems: "center",
          justifyContent: "space-between", maxWidth: "1060px", margin: "0 auto",
        }}>
          <div
            style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", flex: 1 }}
            onClick={() => setExpanded(true)}
          >
            <span style={{ fontSize: "20px", animation: "pulse 1.5s infinite" }}>⏰</span>
            <span style={{ fontWeight: 700, fontSize: "14px" }}>
              {foods.length} food item{foods.length > 1 ? "s" : ""} expiring within 6 hours!
            </span>
            <span style={{
              background: "rgba(255,255,255,0.2)", padding: "2px 10px",
              borderRadius: "20px", fontSize: "12px", fontWeight: 600,
            }}>
              View Details ↓
            </span>
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              onClick={() => navigate("/ngo/available-food")}
              style={{
                background: "white", color: "#92400E", border: "none",
                padding: "6px 16px", borderRadius: "8px", fontSize: "13px",
                fontWeight: 700, cursor: "pointer", fontFamily: "'Nunito', sans-serif",
              }}
            >
              Request Now
            </button>
            <button
              onClick={() => setVisible(false)}
              style={{
                background: "rgba(255,255,255,0.15)", color: "white",
                border: "none", padding: "6px 12px", borderRadius: "8px",
                fontSize: "13px", cursor: "pointer", fontFamily: "'Nunito', sans-serif",
              }}
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* ── Expanded panel ── */}
      {expanded && (
        <div style={{ maxWidth: "1060px", margin: "0 auto", padding: "16px 20px" }}>
          {/* Header */}
          <div style={{
            display: "flex", justifyContent: "space-between",
            alignItems: "center", marginBottom: "14px",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{ fontSize: "22px" }}>⏰</span>
              <span style={{ fontWeight: 700, fontSize: "15px" }}>
                {foods.length} item{foods.length > 1 ? "s" : ""} expiring soon — act now!
              </span>
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                onClick={() => setExpanded(false)}
                style={{
                  background: "rgba(255,255,255,0.15)", color: "white", border: "none",
                  padding: "5px 12px", borderRadius: "6px", fontSize: "12px",
                  cursor: "pointer", fontFamily: "'Nunito', sans-serif",
                }}
              >
                Collapse ↑
              </button>
              <button
                onClick={() => setVisible(false)}
                style={{
                  background: "rgba(255,255,255,0.15)", color: "white", border: "none",
                  padding: "5px 12px", borderRadius: "6px", fontSize: "12px",
                  cursor: "pointer", fontFamily: "'Nunito', sans-serif",
                }}
              >
                ✕ Dismiss
              </button>
            </div>
          </div>

          {/* Food cards in row */}
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            {foods.map((food) => (
              <div key={food._id} style={{
                background: "rgba(255,255,255,0.12)", borderRadius: "10px",
                padding: "12px 16px", minWidth: "220px", flex: "1",
                border: "1px solid rgba(255,255,255,0.2)",
              }}>
                <div style={{ fontWeight: 700, fontSize: "14px", marginBottom: "6px" }}>
                  🍱 {food.foodName}
                </div>
                <div style={{ fontSize: "12px", opacity: 0.9, lineHeight: 1.7 }}>
                  <div>📦 {food.quantity}</div>
                  <div>📍 {food.location}</div>
                  <div>👤 {food.donorId?.name}</div>
                  <div style={{ color: "#FCD34D", fontWeight: 700 }}>
                    ⏰ {timeLeft(food.expiryTime)} left!
                  </div>
                </div>
                <button
                  onClick={() => navigate("/ngo/available-food")}
                  style={{
                    marginTop: "10px", width: "100%", padding: "7px",
                    background: "white", color: "#92400E", border: "none",
                    borderRadius: "6px", fontSize: "12px", fontWeight: 700,
                    cursor: "pointer", fontFamily: "'Nunito', sans-serif",
                  }}
                >
                  Request →
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50%       { transform: scale(1.2); }
        }
      `}</style>
    </div>
  );
};

export default ExpiryAlert;
