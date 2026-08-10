import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const Navbar = () => {
  const { user, logout }      = useAuth();
  const { dark, toggleTheme } = useTheme();
  const navigate              = useNavigate();

  const handleLogout = async () => {
    logout();
    navigate("/");
  };

  const roleColor = {
    Donor: "#2D6A4F",
    NGO:   "#E76F51",
    Admin: "#4B5563",
  }[user?.role] || "#4B5563";

  return (
    <nav style={{
      background: dark ? "#0F172A" : "white",
      padding: "0 28px",
      height: "64px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      boxShadow: dark
        ? "0 2px 12px rgba(0,0,0,0.4)"
        : "0 2px 12px rgba(0,0,0,0.06)",
      position: "sticky",
      top: 0,
      zIndex: 100,
      borderBottom: dark ? "1px solid #1E293B" : "none",
      transition: "background 0.3s",
    }}>

      {/* Logo */}
      <Link
        to="/"
        style={{
          textDecoration: "none",
          display: "flex",
          alignItems: "center",
          gap: "10px",
        }}
      >
        <span style={{ fontSize: "24px" }}>🍱</span>
        <span style={{
          fontFamily: "'Playfair Display', serif",
          fontWeight: 700,
          fontSize: "20px",
          color: dark ? "#52B788" : "#1B4332",
        }}>
          FoodShare
        </span>
      </Link>

      {user && (
        <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>

          {/* Donor links */}
          {user.role === "Donor" && (
            <>
              <NavLink to="/donor/add-food"          dark={dark}>Add Food</NavLink>
              <NavLink to="/donor/my-donations"      dark={dark}>My Donations</NavLink>
              <NavLink to="/donor/incoming-requests" dark={dark}>Incoming Requests</NavLink>
            </>
          )}

          {/* NGO links */}
          {user.role === "NGO" && (
            <>
              <NavLink to="/ngo/available-food" dark={dark}>Available Food</NavLink>
              <NavLink to="/ngo/gallery"        dark={dark}>🖼️ Gallery</NavLink>
              <NavLink to="/ngo/food-map"       dark={dark}>🗺️ Map</NavLink>
              <NavLink to="/ngo/my-requests"    dark={dark}>My Requests</NavLink>
            </>
          )}

          {/* Admin links */}
          {user.role === "Admin" && (
            <>
              <NavLink to="/admin/dashboard"       dark={dark}>Dashboard</NavLink>
              <NavLink to="/admin/download-report" dark={dark}>📊 Report</NavLink>
            </>
          )}

          {/* Dark mode toggle */}
          <button
            onClick={toggleTheme}
            title={dark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            style={{
              width: "38px",
              height: "38px",
              borderRadius: "10px",
              border: `2px solid ${dark ? "#334155" : "#E5E7EB"}`,
              background: dark ? "#1E293B" : "#F9FAFB",
              cursor: "pointer",
              fontSize: "18px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.2s",
              margin: "0 4px",
            }}
          >
            {dark ? "☀️" : "🌙"}
          </button>

          {/* User badge + Logout */}
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            marginLeft: "8px",
          }}>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              background: dark ? "#1E293B" : "#F8F4EF",
              padding: "6px 14px",
              borderRadius: "20px",
              border: dark ? "1px solid #334155" : "none",
            }}>
              <span style={{
                fontSize: "13px",
                color: dark ? "#CBD5E1" : "#6B7280",
                fontWeight: 600,
              }}>
                {user.name}
              </span>
              <span style={{
                fontSize: "11px",
                fontWeight: 700,
                color: "white",
                background: roleColor,
                padding: "2px 8px",
                borderRadius: "10px",
              }}>
                {user.role}
              </span>
            </div>

            <button
              onClick={handleLogout}
              style={{
                background: "none",
                border: `2px solid ${dark ? "#334155" : "#E5E7EB"}`,
                padding: "6px 14px",
                borderRadius: "8px",
                cursor: "pointer",
                fontSize: "13px",
                fontWeight: 600,
                color: dark ? "#94A3B8" : "#6B7280",
                fontFamily: "'Nunito', sans-serif",
                transition: "all 0.2s",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = "#EF4444";
                e.currentTarget.style.color = "#EF4444";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = dark ? "#334155" : "#E5E7EB";
                e.currentTarget.style.color = dark ? "#94A3B8" : "#6B7280";
              }}
            >
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

const NavLink = ({ to, children, dark }) => (
  <Link
    to={to}
    style={{
      textDecoration: "none",
      color: dark ? "#94A3B8" : "#2D6A4F",
      fontWeight: 600,
      fontSize: "13px",
      padding: "6px 10px",
      borderRadius: "8px",
      transition: "background 0.2s, color 0.2s",
      whiteSpace: "nowrap",
      position: "relative",
    }}
    onMouseEnter={e => {
      e.currentTarget.style.background = dark ? "#1E293B" : "#D8F3DC";
      e.currentTarget.style.color = dark ? "#F1F5F9" : "#2D6A4F";
    }}
    onMouseLeave={e => {
      e.currentTarget.style.background = "transparent";
      e.currentTarget.style.color = dark ? "#94A3B8" : "#2D6A4F";
    }}
  >
    {children}
  </Link>
);

export default Navbar;