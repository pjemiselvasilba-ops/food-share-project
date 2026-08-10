import React, { useEffect, useState } from "react";
import API from "../../api/axios";

const STATUS_CONFIG = {
  Pending:   { bg:"#FEF3C7", color:"#92400E", label:"⏳ Pending" },
  Accepted:  { bg:"#D8F3DC", color:"#1B4332", label:"✅ Accepted" },
  Collected: { bg:"#F3F4F6", color:"#4B5563", label:"📦 Collected" },
  Rejected:  { bg:"#FEE2E2", color:"#991B1B", label:"❌ Rejected" },
};

const MyRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState("All");
  const [collecting, setCollecting] = useState(null);
  const [toast, setToast]       = useState(null);

  useEffect(() => { fetchRequests(); }, []);

  const fetchRequests = async () => {
    try {
      const res = await API.get("/requests/my-requests");
      setRequests(res.data.requests);
    } catch { showToast("Failed to load requests", "error"); }
    finally { setLoading(false); }
  };

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleCollected = async (id) => {
    setCollecting(id);
    try {
      await API.put(`/requests/${id}/collected`);
      setRequests((prev) =>
        prev.map((r) => r._id === id ? { ...r, status: "Collected" } : r)
      );
      showToast("Marked as collected. Thank you for helping!", "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update", "error");
    } finally { setCollecting(null); }
  };

  const tabs = ["All", "Pending", "Accepted", "Collected", "Rejected"];
  const filtered = filter === "All" ? requests : requests.filter((r) => r.status === filter);

  const counts = tabs.reduce((acc, t) => {
    acc[t] = t === "All" ? requests.length : requests.filter((r) => r.status === t).length;
    return acc;
  }, {});

  if (loading) return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"60vh" }}>
      <div style={{ textAlign:"center", color:"#6B7280" }}>
        <div style={{ fontSize:"40px", marginBottom:"12px" }}>📋</div>
        <p>Loading your requests...</p>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth:"860px", margin:"36px auto", padding:"0 20px" }}>

      {/* Toast */}
      {toast && (
        <div style={{
          position:"fixed", top:"80px", right:"20px", zIndex:999,
          padding:"14px 20px", borderRadius:"12px", fontSize:"14px", fontWeight:600,
          background: toast.type === "success" ? "#D8F3DC" : "#FEE2E2",
          color:      toast.type === "success" ? "#1B4332" : "#991B1B",
          boxShadow:"0 4px 16px rgba(0,0,0,0.12)", maxWidth:"340px",
        }}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{ marginBottom:"24px" }}>
        <h2 style={{ fontSize:"30px", color:"var(--text)", margin:0 }}>My Requests</h2>
        <p style={{ color:"#6B7280", marginTop:"4px", fontSize:"14px" }}>Track all your food request history</p>
      </div>

      {/* Filter tabs */}
      <div style={{ display:"flex", gap:"8px", marginBottom:"24px", flexWrap:"wrap" }}>
        {tabs.map((t) => (
          <button key={t} onClick={() => setFilter(t)} style={{
            padding:"7px 16px", border:"none", borderRadius:"20px",
            fontFamily:"'Nunito', sans-serif", fontSize:"13px", fontWeight:700,
            cursor:"pointer", transition:"all 0.2s",
            background: filter === t ? "#2D6A4F" : "#F3F4F6",
            color:       filter === t ? "white"   : "#6B7280",
          }}>
            {t} <span style={{
              background: filter === t ? "rgba(255,255,255,0.25)" : "#E5E7EB",
              color:       filter === t ? "white" : "#6B7280",
              padding:"1px 7px", borderRadius:"10px", fontSize:"11px", marginLeft:"4px",
            }}>{counts[t]}</span>
          </button>
        ))}
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div style={{
          background:"white", borderRadius:"16px", padding:"60px 20px",
          textAlign:"center", boxShadow:"0 4px 20px rgba(0,0,0,0.06)",
        }}>
          <div style={{ fontSize:"48px", marginBottom:"12px" }}>📭</div>
          <h3 style={{ color:"var(--text)" }}>No {filter !== "All" ? filter.toLowerCase() : ""} requests</h3>
          <p style={{ color:"#6B7280", marginTop:"6px", fontSize:"14px" }}>
            {filter === "All" ? "Browse available food and make your first request." : `No requests with status "${filter}" found.`}
          </p>
        </div>
      ) : (
        <div style={{ display:"flex", flexDirection:"column", gap:"14px" }}>
          {filtered.map((req) => {
            const s = STATUS_CONFIG[req.status] || STATUS_CONFIG.Pending;
            return (
              <div key={req._id} style={{
                background:"white", borderRadius:"14px", padding:"20px",
                boxShadow:"0 2px 12px rgba(0,0,0,0.06)", display:"flex", gap:"16px",
                alignItems:"flex-start", borderLeft:`4px solid ${s.color}`,
              }}>
                {/* Food image thumbnail */}
                {req.foodId?.image ? (
                  <img src={req.foodId.image} alt={req.foodId?.foodName}
                    style={{ width:"72px", height:"72px", objectFit:"cover", borderRadius:"10px", flexShrink:0 }} />
                ) : (
                  <div style={{
                    width:"72px", height:"72px", borderRadius:"10px", flexShrink:0,
                    background:"#FCE8E3", display:"flex", alignItems:"center",
                    justifyContent:"center", fontSize:"28px",
                  }}>🥘</div>
                )}

                {/* Content */}
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:"8px" }}>
                    <h3 style={{ fontSize:"16px", color:"var(--text)", margin:0 }}>
                      {req.foodId?.foodName || "Deleted food item"}
                    </h3>
                    <span style={{
                      fontSize:"12px", fontWeight:700, padding:"4px 12px",
                      borderRadius:"20px", background: s.bg, color: s.color, whiteSpace:"nowrap",
                    }}>{s.label}</span>
                  </div>

                  <div style={{ display:"flex", gap:"20px", marginTop:"8px", flexWrap:"wrap" }}>
                    {[
                      req.foodId?.quantity && `📦 ${req.foodId.quantity}`,
                      req.foodId?.location && `📍 ${req.foodId.location}`,
                      `📅 Requested: ${new Date(req.createdAt).toLocaleDateString()}`,
                    ].filter(Boolean).map((t) => (
                      <span key={t} style={{ fontSize:"12px", color:"#6B7280" }}>{t}</span>
                    ))}
                  </div>

                  {/* Action — only if Accepted */}
                  {req.status === "Accepted" && (
                    <div style={{ marginTop:"14px", display:"flex", alignItems:"center", gap:"12px" }}>
                      <button
                        onClick={() => handleCollected(req._id)}
                        disabled={collecting === req._id}
                        style={{
                          padding:"9px 20px", border:"none", borderRadius:"8px",
                          background: collecting === req._id ? "#D1D5DB" : "#E76F51",
                          color:"white", fontSize:"13px", fontWeight:700,
                          cursor: collecting === req._id ? "not-allowed" : "pointer",
                          fontFamily:"'Nunito', sans-serif",
                        }}
                      >
                        {collecting === req._id ? "Updating..." : "✅ Mark as Collected"}
                      </button>
                      <span style={{ fontSize:"12px", color:"#2D6A4F", fontWeight:600 }}>
                        Your request was accepted — go collect the food!
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyRequests;
