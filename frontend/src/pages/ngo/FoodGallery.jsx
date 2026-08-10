import React, { useEffect, useState } from "react";
import API from "../../api/axios";

const FoodGallery = () => {
  const [foods, setFoods]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [lightbox, setLightbox]   = useState(null);  // selected food for fullscreen
  const [filter, setFilter]       = useState("All");
  const [search, setSearch]       = useState("");
  const [requesting, setRequesting] = useState(null);
  const [toast, setToast]         = useState(null);

  useEffect(() => {
    API.get("/requests/available")
      .then((res) => setFoods(res.data.foods))
      .catch(() => showToast("Failed to load gallery", "error"))
      .finally(() => setLoading(false));
  }, []);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleRequest = async (foodId) => {
    setRequesting(foodId);
    try {
      await API.post("/requests/create", { foodId });
      setFoods((prev) => prev.filter((f) => f._id !== foodId));
      if (lightbox?._id === foodId) setLightbox(null);
      showToast("Food requested successfully!");
    } catch (err) {
      showToast(err.response?.data?.message || "Request failed", "error");
    } finally {
      setRequesting(null); }
  };

  const timeLeft = (expiry) => {
    const h = Math.floor((new Date(expiry) - new Date()) / 3600000);
    if (h < 0)  return { label: "Expired",    urgent: true  };
    if (h < 6)  return { label: `${h}h left`, urgent: true  };
    if (h < 24) return { label: `${h}h left`, urgent: false };
    return { label: `${Math.floor(h / 24)}d left`, urgent: false };
  };

  // Filter: With Image / Without Image / All
  const tabs    = ["All", "With Photo", "No Photo"];
  const filtered = foods
    .filter((f) => {
      if (filter === "With Photo") return f.image && f.image !== "";
      if (filter === "No Photo")   return !f.image || f.image === "";
      return true;
    })
    .filter((f) =>
      f.foodName.toLowerCase().includes(search.toLowerCase()) ||
      f.location.toLowerCase().includes(search.toLowerCase())
    );

  if (loading) return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"60vh" }}>
      <div style={{ textAlign:"center", color:"#6B7280" }}>
        <div style={{ fontSize:"48px", marginBottom:"12px" }}>🖼️</div>
        <p style={{ fontSize:"14px" }}>Loading gallery...</p>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: "1100px", margin: "36px auto", padding: "0 20px" }}>

      {/* Toast */}
      {toast && (
        <div style={{
          position:"fixed", top:"80px", right:"20px", zIndex:1000,
          padding:"14px 20px", borderRadius:"12px", fontSize:"14px", fontWeight:600,
          background: toast.type === "success" ? "#D8F3DC" : "#FEE2E2",
          color:      toast.type === "success" ? "#1B4332" : "#991B1B",
          boxShadow:"0 4px 16px rgba(0,0,0,0.12)", maxWidth:"340px",
        }}>{toast.msg}</div>
      )}

      {/* ── Lightbox Overlay ── */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          style={{
            position:"fixed", inset:0, background:"rgba(0,0,0,0.85)",
            zIndex:200, display:"flex", alignItems:"center", justifyContent:"center",
            padding:"20px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background:"white", borderRadius:"20px", overflow:"hidden",
              maxWidth:"680px", width:"100%", boxShadow:"0 24px 60px rgba(0,0,0,0.4)",
            }}
          >
            {/* Lightbox image */}
            {lightbox.image ? (
              <img
                src={lightbox.image}
                alt={lightbox.foodName}
                style={{ width:"100%", height:"320px", objectFit:"cover" }}
              />
            ) : (
              <div style={{
                width:"100%", height:"240px",
                background:"linear-gradient(135deg, #D8F3DC, #52B788)",
                display:"flex", alignItems:"center", justifyContent:"center", fontSize:"80px",
              }}>🥘</div>
            )}

            {/* Lightbox details */}
            <div style={{ padding:"24px 28px" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:"16px" }}>
                <h2 style={{ fontSize:"22px", color:"#1A1A2E", margin:0 }}>
                  {lightbox.foodName}
                </h2>
                <button
                  onClick={() => setLightbox(null)}
                  style={{
                    background:"#F3F4F6", border:"none", borderRadius:"50%",
                    width:"32px", height:"32px", cursor:"pointer", fontSize:"16px",
                    display:"flex", alignItems:"center", justifyContent:"center",
                  }}
                >✕</button>
              </div>

              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"12px", marginBottom:"20px" }}>
                {[
                  { icon:"📦", label:"Quantity",  val: lightbox.quantity },
                  { icon:"📍", label:"Location",  val: lightbox.location },
                  { icon:"👤", label:"Donor",     val: lightbox.donorId?.name },
                  { icon:"⏰", label:"Expires",   val: new Date(lightbox.expiryTime).toLocaleString() },
                ].map((row) => (
                  <div key={row.label} style={{
                    background:"#F9FAFB", borderRadius:"10px", padding:"12px 14px",
                  }}>
                    <div style={{ fontSize:"11px", color:"#9CA3AF", marginBottom:"3px", fontWeight:600 }}>
                      {row.icon} {row.label}
                    </div>
                    <div style={{ fontSize:"14px", color:"#1A1A2E", fontWeight:600 }}>
                      {row.val}
                    </div>
                  </div>
                ))}
              </div>

              {(() => {
                const tl = timeLeft(lightbox.expiryTime);
                return (
                  <div style={{
                    padding:"10px 14px", borderRadius:"8px", marginBottom:"16px",
                    background: tl.urgent ? "#FEE2E2" : "#D8F3DC",
                    color:      tl.urgent ? "#991B1B" : "#1B4332",
                    fontWeight: 700, fontSize:"13px",
                  }}>
                    ⏰ {tl.urgent ? "⚠️ Expiring soon — " : ""}Time left: {tl.label}
                  </div>
                );
              })()}

              <button
                onClick={() => handleRequest(lightbox._id)}
                disabled={requesting === lightbox._id}
                style={{
                  width:"100%", padding:"14px", border:"none", borderRadius:"12px",
                  background: requesting === lightbox._id ? "#D1D5DB" : "#E76F51",
                  color:"white", fontSize:"15px", fontWeight:700,
                  cursor: requesting === lightbox._id ? "not-allowed" : "pointer",
                  fontFamily:"'Nunito', sans-serif",
                }}
              >
                {requesting === lightbox._id ? "Requesting..." : "🤝 Request This Food"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:"24px", flexWrap:"wrap", gap:"16px" }}>
        <div>
          <h2 style={{ fontSize:"30px", color:"#1A1A2E", margin:0 }}>🖼️ Food Gallery</h2>
          <p style={{ color:"#6B7280", marginTop:"4px", fontSize:"14px" }}>
            {filtered.length} item{filtered.length !== 1 ? "s" : ""} — click any card to view details
          </p>
        </div>
        <input
          type="text"
          placeholder="Search food or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            padding:"10px 14px", border:"2px solid #E5E7EB",
            borderRadius:"10px", fontSize:"14px", outline:"none",
            fontFamily:"'Nunito', sans-serif", width:"240px",
          }}
          onFocus={e => e.target.style.borderColor = "#52B788"}
          onBlur={e  => e.target.style.borderColor = "#E5E7EB"}
        />
      </div>

      {/* Filter tabs */}
      <div style={{ display:"flex", gap:"8px", marginBottom:"24px" }}>
        {tabs.map((t) => (
          <button key={t} onClick={() => setFilter(t)} style={{
            padding:"7px 18px", border:"none", borderRadius:"20px",
            fontFamily:"'Nunito', sans-serif", fontWeight:700, fontSize:"13px",
            cursor:"pointer", transition:"all 0.2s",
            background: filter === t ? "#2D6A4F" : "#F3F4F6",
            color:       filter === t ? "white"   : "#6B7280",
          }}>{t}</button>
        ))}
      </div>

      {/* Gallery Grid */}
      {filtered.length === 0 ? (
        <div style={{
          background:"white", borderRadius:"16px", padding:"60px 20px",
          textAlign:"center", boxShadow:"0 4px 20px rgba(0,0,0,0.06)",
        }}>
          <div style={{ fontSize:"52px", marginBottom:"14px" }}>🖼️</div>
          <h3 style={{ color:"#1A1A2E", margin:"0 0 8px" }}>No items found</h3>
          <p style={{ color:"#6B7280", fontSize:"14px" }}>Try changing the filter or search term.</p>
        </div>
      ) : (
        <div style={{
          display:"grid",
          gridTemplateColumns:"repeat(auto-fill, minmax(240px, 1fr))",
          gap:"20px",
        }}>
          {filtered.map((food) => {
            const tl = timeLeft(food.expiryTime);
            return (
              <div
                key={food._id}
                onClick={() => setLightbox(food)}
                style={{
                  background:"white", borderRadius:"16px", overflow:"hidden",
                  boxShadow:"0 2px 12px rgba(0,0,0,0.07)", cursor:"pointer",
                  border:"2px solid transparent", transition:"all 0.2s",
                  position:"relative",
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform   = "translateY(-4px)";
                  e.currentTarget.style.boxShadow   = "0 12px 28px rgba(0,0,0,0.14)";
                  e.currentTarget.style.borderColor = "#52B788";
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform   = "translateY(0)";
                  e.currentTarget.style.boxShadow   = "0 2px 12px rgba(0,0,0,0.07)";
                  e.currentTarget.style.borderColor = "transparent";
                }}
              >
                {/* Image */}
                {food.image ? (
                  <div style={{ position:"relative" }}>
                    <img
                      src={food.image}
                      alt={food.foodName}
                      style={{ width:"100%", height:"180px", objectFit:"cover", display:"block" }}
                    />
                    {/* Zoom icon on hover */}
                    <div style={{
                      position:"absolute", inset:0, background:"rgba(0,0,0,0)",
                      display:"flex", alignItems:"center", justifyContent:"center",
                      fontSize:"32px", transition:"background 0.2s",
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = "rgba(0,0,0,0.3)"}
                    onMouseLeave={e => e.currentTarget.style.background = "rgba(0,0,0,0)"}
                    >
                      <span style={{ opacity:0, transition:"opacity 0.2s" }}
                        onMouseEnter={e => e.currentTarget.style.opacity = "1"}
                        onMouseLeave={e => e.currentTarget.style.opacity = "0"}
                      >🔍</span>
                    </div>
                  </div>
                ) : (
                  <div style={{
                    width:"100%", height:"180px",
                    background:"linear-gradient(135deg, #D8F3DC 0%, #52B788 100%)",
                    display:"flex", alignItems:"center", justifyContent:"center",
                    fontSize:"56px",
                  }}>🥘</div>
                )}

                {/* Expiry badge */}
                <div style={{
                  position:"absolute", top:"10px", right:"10px",
                  background: tl.urgent ? "#DC2626" : "#2D6A4F",
                  color:"white", fontSize:"11px", fontWeight:700,
                  padding:"3px 9px", borderRadius:"20px",
                }}>
                  ⏰ {tl.label}
                </div>

                {/* Card body */}
                <div style={{ padding:"14px 16px" }}>
                  <h3 style={{
                    fontSize:"16px", color:"#1A1A2E", margin:"0 0 6px",
                    whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis",
                  }}>
                    {food.foodName}
                  </h3>
                  <div style={{ fontSize:"12px", color:"#6B7280", display:"flex", flexDirection:"column", gap:"3px" }}>
                    <span>📦 {food.quantity}</span>
                    <span>📍 {food.location.substring(0, 28)}{food.location.length > 28 ? "..." : ""}</span>
                    <span>👤 {food.donorId?.name}</span>
                  </div>

                  <button
                    onClick={(e) => { e.stopPropagation(); handleRequest(food._id); }}
                    disabled={requesting === food._id}
                    style={{
                      marginTop:"12px", width:"100%", padding:"9px",
                      border:"none", borderRadius:"8px",
                      background: requesting === food._id ? "#D1D5DB" : "#E76F51",
                      color:"white", fontSize:"13px", fontWeight:700,
                      cursor: requesting === food._id ? "not-allowed" : "pointer",
                      fontFamily:"'Nunito', sans-serif",
                    }}
                  >
                    {requesting === food._id ? "Requesting..." : "Request →"}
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

export default FoodGallery;
