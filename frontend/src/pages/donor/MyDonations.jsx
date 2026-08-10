import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/axios";

const statusBadge = (status) => {
  const map = {
    Available: "badge badge-green",
    Requested: "badge badge-amber",
    Collected: "badge badge-gray",
  };
  return <span className={map[status] || "badge badge-gray"}>{status}</span>;
};

const MyDonations = () => {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    API.get("/food/my-donations")
      .then((res) => setFoods(res.data.foods))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ textAlign: "center", padding: "60px", color: "var(--muted)" }}>Loading donations...</div>;

  return (
    <div style={{ maxWidth: "960px", margin: "40px auto", padding: "0 20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "28px" }}>
        <div>
          <h2 style={{ fontSize: "32px", color: "var(--text)" }}>My Donations</h2>
          <p style={{ color: "var(--muted)", marginTop: "4px" }}>{foods.length} donation{foods.length !== 1 ? "s" : ""} total</p>
        </div>
        <button className="btn-green" onClick={() => navigate("/donor/add-food")}>
          + Add Food
        </button>
      </div>

      {foods.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "60px 20px" }}>
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>🍽️</div>
          <h3 style={{ color: "var(--text)", marginBottom: "8px" }}>No donations yet</h3>
          <p style={{ color: "var(--muted)", marginBottom: "24px" }}>Start sharing food and make a difference!</p>
          <button className="btn-green" onClick={() => navigate("/donor/add-food")}>
            Add Your First Donation
          </button>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px" }}>
          {foods.map((food) => (
            <div key={food._id} className="card" style={{ overflow: "hidden", padding: "0" }}>
              {food.image ? (
                <img src={food.image} alt={food.foodName}
                  style={{ width: "100%", height: "160px", objectFit: "cover" }} />
              ) : (
                <div style={{
                  width: "100%", height: "160px", background: "var(--green-pale)",
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: "48px",
                }}>🥗</div>
              )}
              <div style={{ padding: "20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                  <h3 style={{ fontSize: "18px", color: "var(--text)" }}>{food.foodName}</h3>
                  {statusBadge(food.status)}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <span style={{ fontSize: "13px", color: "var(--muted)" }}>📦 {food.quantity}</span>
                  <span style={{ fontSize: "13px", color: "var(--muted)" }}>📍 {food.location}</span>
                  <span style={{ fontSize: "13px", color: "var(--muted)" }}>
                    ⏰ Expires: {new Date(food.expiryTime).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyDonations;
