import React, { useEffect, useState } from "react";
import API from "../../api/axios";

const AvailableFood = () => {
  const [foods, setFoods]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [requesting, setRequesting] = useState(null);
  const [toast, setToast]       = useState(null);
  const [search, setSearch]     = useState("");

  useEffect(() => { fetchFoods(); }, []);

  const fetchFoods = async () => {
    try {
      const res = await API.get("/requests/available");
      setFoods(res.data.foods);
    } catch { showToast("Failed to load food listings", "error"); }
    finally { setLoading(false); }
  };

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleRequest = async (foodId) => {
    setRequesting(foodId);
    try {
      await API.post("/requests/create", { foodId });
      showToast("Food requested! Waiting for donor confirmation.", "success");
      setFoods((prev) => prev.filter((f) => f._id !== foodId));
    } catch (err) {
      showToast(err.response?.data?.message || "Request failed", "error");
    } finally { setRequesting(null); }
  };

  const filtered = foods.filter(
    (f) =>
      f.foodName.toLowerCase().includes(search.toLowerCase()) ||
      f.location.toLowerCase().includes(search.toLowerCase())
  );

  const timeLeft = (expiry) => {
    const diff = new Date(expiry) - new Date();
    if (diff <= 0) return { label: "Expired", urgent: true };
    const h = Math.floor(diff / 3600000);
    if (h < 24) return { label: `${h}h left`, urgent: h < 6 };
    return { label: `${Math.floor(h / 24)}d left`, urgent: false };
  };

  if (loading) return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"60vh" }}>
      <div style={{ textAlign:"center", color:"var(--muted)" }}>
        <div style={{ fontSize:"40px", marginBottom:"12px" }}>🔍</div>
        <p>Finding available food...</p>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth:"1060px", margin:"36px auto", padding:"0 20px" }}>

      {/* Toast */}
      {toast && (
        <div style={{
          position:"fixed", top:"80px", right:"20px", zIndex:999,
          padding:"14px 20px", borderRadius:"12px", fontSize:"14px", fontWeight:600,
          background: toast.type === "success" ? "#D8F3DC" : "#FEE2E2",
          color:      toast.type === "success" ? "#1B4332" : "#991B1B",
          boxShadow:"0 4px 16px rgba(0,0,0,0.12)", maxWidth:"340px",
        }}>
          {toast.type === "success" ? "✅ " : "❌ "}{toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:"28px", flexWrap:"wrap", gap:"16px" }}>
        <div>
          <h2 style={{ fontSize:"30px", color:"var(--text)", margin:0 }}>Available Food</h2>
          <p style={{ color:"var(--muted)", marginTop:"4px", fontSize:"14px" }}>
            {filtered.length} item{filtered.length !== 1 ? "s" : ""} ready for collection
          </p>
        </div>
        <input
          type="text" placeholder="Search by food name or location..."
          value={search} onChange={(e) => setSearch(e.target.value)}
          style={{ width:"280px", padding:"10px 14px", borderRadius:"10px",
            border:"2px solid var(--border)", fontSize:"14px", outline:"none" }}
        />
      </div>

      {filtered.length === 0 ? (
        <div style={{
          background:"white", borderRadius:"16px", padding:"60px 20px",
          textAlign:"center", boxShadow:"0 4px 20px rgba(0,0,0,0.06)",
        }}>
          <div style={{ fontSize:"52px", marginBottom:"16px" }}>🍽️</div>
          <h3 style={{ color:"var(--text)", marginBottom:"8px" }}>No food available right now</h3>
          <p style={{ color:"var(--muted)", fontSize:"14px" }}>Check back soon — donors are actively listing food nearby.</p>
        </div>
      ) : (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(290px,1fr))", gap:"20px" }}>
          {filtered.map((food) => {
            const tl = timeLeft(food.expiryTime);
            return (
              <div key={food._id} style={{
                background:"white", borderRadius:"16px", overflow:"hidden",
                boxShadow:"0 4px 16px rgba(0,0,0,0.07)",
                border: tl.urgent ? "2px solid #FCA5A5" : "2px solid transparent",
                transition:"transform 0.2s, box-shadow 0.2s",
              }}
              onMouseEnter={e => { e.currentTarget.style.transform="translateY(-3px)"; e.currentTarget.style.boxShadow="0 8px 24px rgba(0,0,0,0.12)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.boxShadow="0 4px 16px rgba(0,0,0,0.07)"; }}
              >
                {/* Image */}
                {food.image ? (
                  <img src={food.image} alt={food.foodName}
                    style={{ width:"100%", height:"170px", objectFit:"cover" }} />
                ) : (
                  <div style={{
                    width:"100%", height:"170px",
                    background:"linear-gradient(135deg, #FCE8E3 0%, #F4A261 100%)",
                    display:"flex", alignItems:"center", justifyContent:"center", fontSize:"52px",
                  }}>🥘</div>
                )}

                <div style={{ padding:"18px" }}>
                  {/* Title + Time badge */}
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:"12px" }}>
                    <h3 style={{ fontSize:"17px", color:"var(--text)", margin:0, flex:1, paddingRight:"8px" }}>
                      {food.foodName}
                    </h3>
                    <span style={{
                      fontSize:"11px", fontWeight:700, padding:"3px 8px", borderRadius:"20px", whiteSpace:"nowrap",
                      background: tl.urgent ? "#FEE2E2" : "#D8F3DC",
                      color:      tl.urgent ? "#991B1B" : "#1B4332",
                    }}>{tl.label}</span>
                  </div>

                  {/* Details */}
                  <div style={{ display:"flex", flexDirection:"column", gap:"6px", marginBottom:"16px" }}>
                    {[
                      { icon:"📦", text: food.quantity },
                      { icon:"📍", text: food.location },
                      { icon:"👤", text: `Donor: ${food.donorId?.name}` },
                      { icon:"⏰", text: new Date(food.expiryTime).toLocaleString() },
                    ].map((row) => (
                      <div key={row.text} style={{ display:"flex", gap:"6px", fontSize:"13px", color:"#6B7280" }}>
                        <span>{row.icon}</span><span>{row.text}</span>
                      </div>
                    ))}
                  </div>

                  {/* Request button */}
                  <button
                    onClick={() => handleRequest(food._id)}
                    disabled={requesting === food._id}
                    style={{
                      width:"100%", padding:"12px", border:"none", borderRadius:"10px",
                      background: requesting === food._id ? "#D1D5DB" : "#E76F51",
                      color:"white", fontSize:"14px", fontWeight:700,
                      cursor: requesting === food._id ? "not-allowed" : "pointer",
                      fontFamily:"'Nunito', sans-serif", transition:"background 0.2s",
                    }}
                  >
                    {requesting === food._id ? "Requesting..." : "Request This Food →"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AvailableFood;
