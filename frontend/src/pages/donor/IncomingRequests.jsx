import React, { useEffect, useState } from "react";
import API from "../../api/axios";

const STATUS_CONFIG = {
  Pending:   { bg:"#FEF3C7", color:"#92400E", label:"⏳ Pending" },
  Accepted:  { bg:"#D8F3DC", color:"#1B4332", label:"✅ Accepted" },
  Collected: { bg:"#F3F4F6", color:"#4B5563", label:"📦 Collected" },
  Rejected:  { bg:"#FEE2E2", color:"#991B1B", label:"❌ Rejected" },
};

const IncomingRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [busy, setBusy]         = useState(null);
  const [filter, setFilter]     = useState("All");
  const [toast, setToast]       = useState(null);

  useEffect(() => { fetchRequests(); }, []);

  const fetchRequests = async () => {
    try {
      const res = await API.get("/requests/incoming");
      setRequests(res.data.requests);
    } catch { showToast("Failed to load requests", "error"); }
    finally { setLoading(false); }
  };

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleAction = async (id, action) => {
    setBusy(id + action);
    try {
      await API.put(`/requests/${id}/${action}`);
      setRequests((prev) =>
        prev.map((r) =>
          r._id === id ? { ...r, status: action === "accept" ? "Accepted" : "Rejected" } : r
        )
      );
      showToast(action === "accept" ? "Request accepted! NGO will be notified." : "Request rejected.", "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Action failed", "error");
    } finally { setBusy(null); }
  };

  const tabs    = ["All", "Pending", "Accepted", "Collected", "Rejected"];
  const filtered = filter === "All" ? requests : requests.filter((r) => r.status === filter);
  const counts  = tabs.reduce((acc, t) => {
    acc[t] = t === "All" ? requests.length : requests.filter((r) => r.status === t).length;
    return acc;
  }, {});

  if (loading) return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"60vh" }}>
      <div style={{ textAlign:"center", color:"#6B7280" }}>
        <div style={{ fontSize:"40px", marginBottom:"12px" }}>📬</div>
        <p>Loading incoming requests...</p>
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
        }}>{toast.msg}</div>
      )}

      {/* Header */}
      <div style={{ marginBottom:"24px" }}>
        <h2 style={{ fontSize:"30px", color:"var(--text)", margin:0 }}>Incoming Requests</h2>
        <p style={{ color:"#6B7280", marginTop:"4px", fontSize:"14px" }}>
          NGOs requesting your food donations — accept or reject below
        </p>
      </div>

      {/* Tabs */}
      <div style={{ display:"flex", gap:"8px", marginBottom:"24px", flexWrap:"wrap" }}>
        {tabs.map((t) => (
          <button key={t} onClick={() => setFilter(t)} style={{
            padding:"7px 16px", border:"none", borderRadius:"20px",
            fontFamily:"'Nunito', sans-serif", fontSize:"13px", fontWeight:700, cursor:"pointer",
            background: filter === t ? "#2D6A4F" : "#F3F4F6",
            color:       filter === t ? "white"   : "#6B7280",
          }}>
            {t}{" "}
            <span style={{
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
            When NGOs request your food, they'll appear here.
          </p>
        </div>
      ) : (
        <div style={{ display:"flex", flexDirection:"column", gap:"14px" }}>
          {filtered.map((req) => {
            const s = STATUS_CONFIG[req.status] || STATUS_CONFIG.Pending;
            return (
              <div key={req._id} style={{
                background:"white", borderRadius:"14px", padding:"20px",
                boxShadow:"0 2px 12px rgba(0,0,0,0.06)",
                borderLeft:`4px solid ${s.color}`,
              }}>
                <div style={{ display:"flex", gap:"16px", alignItems:"flex-start" }}>
                  {/* Food image */}
                  {req.foodId?.image ? (
                    <img src={req.foodId.image} alt={req.foodId?.foodName}
                      style={{ width:"72px", height:"72px", objectFit:"cover", borderRadius:"10px", flexShrink:0 }} />
                  ) : (
                    <div style={{
                      width:"72px", height:"72px", borderRadius:"10px", flexShrink:0,
                      background:"#D8F3DC", display:"flex", alignItems:"center",
                      justifyContent:"center", fontSize:"28px",
                    }}>🥗</div>
                  )}

                  <div style={{ flex:1 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:"8px" }}>
                      <div>
                        <h3 style={{ fontSize:"16px", color:"var(--text)", margin:"0 0 4px 0" }}>
                          {req.foodId?.foodName || "Deleted item"}
                        </h3>
                        <p style={{ fontSize:"13px", color:"#6B7280", margin:0 }}>
                          📦 {req.foodId?.quantity} &nbsp;·&nbsp; 📍 {req.foodId?.location}
                        </p>
                      </div>
                      <span style={{
                        fontSize:"12px", fontWeight:700, padding:"4px 12px",
                        borderRadius:"20px", background: s.bg, color: s.color,
                      }}>{s.label}</span>
                    </div>

                    {/* NGO info */}
                    <div style={{
                      marginTop:"12px", padding:"10px 14px",
                      background:"#F8F4EF", borderRadius:"8px",
                      display:"flex", gap:"20px", flexWrap:"wrap",
                    }}>
                      <span style={{ fontSize:"13px", color:"#4B5563" }}>
                        🏢 <strong>{req.ngoId?.name}</strong>
                      </span>
                      <span style={{ fontSize:"13px", color:"#6B7280" }}>
                        ✉️ {req.ngoId?.email}
                      </span>
                      <span style={{ fontSize:"13px", color:"#6B7280" }}>
                        📅 {new Date(req.createdAt).toLocaleString()}
                      </span>
                    </div>

                    {/* Accept / Reject buttons — only for Pending */}
                    {req.status === "Pending" && (
                      <div style={{ display:"flex", gap:"10px", marginTop:"14px" }}>
                        <button
                          onClick={() => handleAction(req._id, "accept")}
                          disabled={busy === req._id + "accept"}
                          style={{
                            padding:"9px 22px", border:"none", borderRadius:"8px",
                            background: busy === req._id + "accept" ? "#D1D5DB" : "#2D6A4F",
                            color:"white", fontSize:"13px", fontWeight:700,
                            cursor: busy === req._id + "accept" ? "not-allowed" : "pointer",
                            fontFamily:"'Nunito', sans-serif",
                          }}
                        >
                          {busy === req._id + "accept" ? "Accepting..." : "✅ Accept"}
                        </button>
                        <button
                          onClick={() => handleAction(req._id, "reject")}
                          disabled={busy === req._id + "reject"}
                          style={{
                            padding:"9px 22px", border:"2px solid #FCA5A5", borderRadius:"8px",
                            background:"white", color:"#991B1B",
                            fontSize:"13px", fontWeight:700,
                            cursor: busy === req._id + "reject" ? "not-allowed" : "pointer",
                            fontFamily:"'Nunito', sans-serif",
                          }}
                        >
                          {busy === req._id + "reject" ? "Rejecting..." : "❌ Reject"}
                        </button>
                      </div>
                    )}

                    {req.status === "Accepted" && (
                      <p style={{ marginTop:"12px", fontSize:"13px", color:"#2D6A4F", fontWeight:600 }}>
                        ✅ You accepted this request. The NGO will collect the food.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default IncomingRequests;
