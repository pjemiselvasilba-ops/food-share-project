import React, { useEffect, useState } from "react";
import API from "../../api/axios";

/* ── small reusable stat card ── */
const StatCard = ({ icon, label, value, sub, accent }) => (
  <div style={{
    background:"white", borderRadius:"14px", padding:"20px",
    boxShadow:"0 2px 12px rgba(0,0,0,0.06)",
    borderTop:`4px solid ${accent}`,
  }}>
    <div style={{ fontSize:"30px", marginBottom:"8px" }}>{icon}</div>
    <div style={{ fontSize:"32px", fontWeight:800, color: accent, fontFamily:"'Nunito',sans-serif" }}>{value}</div>
    <div style={{ fontSize:"13px", color:"#6B7280", marginTop:"2px", fontWeight:600 }}>{label}</div>
    {sub && <div style={{ fontSize:"12px", color:"#9CA3AF", marginTop:"4px" }}>{sub}</div>}
  </div>
);

/* ── status badge ── */
const Badge = ({ status }) => {
  const map = {
    Available: { bg:"#D8F3DC", color:"#1B4332" },
    Requested: { bg:"#FEF3C7", color:"#92400E" },
    Collected: { bg:"#F3F4F6", color:"#4B5563" },
    Pending:   { bg:"#FEF3C7", color:"#92400E" },
    Accepted:  { bg:"#D8F3DC", color:"#1B4332" },
    Rejected:  { bg:"#FEE2E2", color:"#991B1B" },
    Donor:     { bg:"#D8F3DC", color:"#1B4332" },
    NGO:       { bg:"#FCE8E3", color:"#C45E3E" },
    Admin:     { bg:"#EDE9FE", color:"#5B21B6" },
  };
  const s = map[status] || { bg:"#F3F4F6", color:"#6B7280" };
  return (
    <span style={{
      fontSize:"11px", fontWeight:700, padding:"3px 10px", borderRadius:"20px",
      background: s.bg, color: s.color,
    }}>{status}</span>
  );
};

/* ── delete button ── */
const DeleteBtn = ({ onClick, busy }) => (
  <button onClick={onClick} disabled={busy} style={{
    background:"#FEE2E2", color:"#991B1B", border:"none",
    padding:"5px 12px", borderRadius:"6px", cursor: busy ? "not-allowed" : "pointer",
    fontSize:"12px", fontWeight:700, fontFamily:"'Nunito',sans-serif",
    opacity: busy ? 0.6 : 1,
  }}>
    {busy ? "..." : "Delete"}
  </button>
);

/* ─────────────────────────────── */
const AdminDashboard = () => {
  const [stats, setStats]       = useState(null);
  const [users, setUsers]       = useState([]);
  const [foods, setFoods]       = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [tab, setTab]           = useState("overview");
  const [busy, setBusy]         = useState(null);
  const [toast, setToast]       = useState(null);
  const [cleaning, setCleaning] = useState(false);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const [s, u, f, r] = await Promise.all([
        API.get("/admin/stats"),
        API.get("/admin/users"),
        API.get("/admin/donations"),
        API.get("/admin/requests"),
      ]);
      setStats(s.data.stats);
      setUsers(u.data.users);
      setFoods(f.data.foods);
      setRequests(r.data.requests);
    } catch { showToast("Failed to load dashboard data", "error"); }
    finally { setLoading(false); }
  };

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const deleteUser = async (id, name) => {
    if (!confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    setBusy("u" + id);
    try {
      await API.delete(`/admin/users/${id}`);
      setUsers((p) => p.filter((u) => u._id !== id));
      setStats((s) => ({ ...s, totalUsers: s.totalUsers - 1 }));
      showToast(`User "${name}" deleted`);
    } catch (err) { showToast(err.response?.data?.message || "Delete failed", "error"); }
    finally { setBusy(null); }
  };

  const deleteDonation = async (id, name) => {
    if (!confirm(`Delete food "${name}"?`)) return;
    setBusy("f" + id);
    try {
      await API.delete(`/admin/donations/${id}`);
      setFoods((p) => p.filter((f) => f._id !== id));
      setStats((s) => ({ ...s, totalDonations: s.totalDonations - 1 }));
      showToast(`Food "${name}" deleted`);
    } catch (err) { showToast(err.response?.data?.message || "Delete failed", "error"); }
    finally { setBusy(null); }
  };

  const deleteInactive = async () => {
    if (!confirm("Delete all expired and uncollected food records?")) return;
    setCleaning(true);
    try {
      const res = await API.delete("/admin/inactive");
      showToast(res.data.message);
      fetchAll(); // refresh everything
    } catch (err) { showToast(err.response?.data?.message || "Cleanup failed", "error"); }
    finally { setCleaning(false); }
  };

  /* ── table style helpers ── */
  const TH = ({ children }) => (
    <th style={{ padding:"12px 16px", textAlign:"left", fontSize:"11px",
      fontWeight:700, color:"#9CA3AF", textTransform:"uppercase",
      letterSpacing:"0.06em", background:"#F9FAFB", borderBottom:"1px solid #F3F4F6" }}>
      {children}
    </th>
  );
  const TD = ({ children, muted }) => (
    <td style={{ padding:"12px 16px", fontSize:"13px",
      color: muted ? "#6B7280" : "#1A1A2E", borderBottom:"1px solid #F9FAFB" }}>
      {children}
    </td>
  );

  const tabs = [
    { id:"overview",  label:"Overview"  },
    { id:"users",     label:`Users (${users.length})` },
    { id:"donations", label:`Donations (${foods.length})` },
    { id:"requests",  label:`Requests (${requests.length})` },
  ];

  if (loading) return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"60vh" }}>
      <div style={{ textAlign:"center", color:"#6B7280" }}>
        <div style={{ fontSize:"40px", marginBottom:"12px" }}>📊</div>
        <p>Loading admin dashboard...</p>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth:"1100px", margin:"36px auto", padding:"0 20px" }}>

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
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:"28px", flexWrap:"wrap", gap:"16px" }}>
        <div>
          <h2 style={{ fontSize:"30px", color:"var(--text)", margin:0 }}>Admin Dashboard</h2>
          <p style={{ color:"#6B7280", marginTop:"4px", fontSize:"14px" }}>Full system overview and management</p>
        </div>
        <button onClick={deleteInactive} disabled={cleaning} style={{
          padding:"10px 20px", border:"2px solid #E76F51", borderRadius:"10px",
          background:"white", color:"#E76F51", fontSize:"13px", fontWeight:700,
          cursor: cleaning ? "not-allowed" : "pointer", fontFamily:"'Nunito',sans-serif",
        }}>
          {cleaning ? "Cleaning..." : "🗑 Delete Inactive Records"}
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display:"flex", gap:"4px", marginBottom:"28px",
        background:"#F3F4F6", padding:"4px", borderRadius:"12px", width:"fit-content" }}>
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding:"9px 18px", border:"none", borderRadius:"9px",
            fontFamily:"'Nunito',sans-serif", fontWeight:700, fontSize:"13px",
            cursor:"pointer", transition:"all 0.2s",
            background: tab === t.id ? "white" : "transparent",
            color:       tab === t.id ? "#1A1A2E" : "#6B7280",
            boxShadow:   tab === t.id ? "0 1px 6px rgba(0,0,0,0.1)" : "none",
          }}>{t.label}</button>
        ))}
      </div>

      {/* ─── OVERVIEW TAB ─── */}
      {tab === "overview" && stats && (
        <>
          {/* Big stat cards */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))", gap:"16px", marginBottom:"28px" }}>
            <StatCard icon="👥" label="Total Users"      value={stats.totalUsers}      sub={`${stats.donors} Donors · ${stats.ngos} NGOs`} accent="#2D6A4F" />
            <StatCard icon="🍱" label="Total Donations"  value={stats.totalDonations}  sub={`${stats.availableFoods} still available`}     accent="#E76F51" />
            <StatCard icon="📋" label="Total Requests"   value={stats.totalRequests}   sub={`${stats.pendingRequests} pending`}            accent="#F4A261" />
            <StatCard icon="✅" label="Collected Foods"  value={stats.collectedFoods}  sub="Successfully handed over"                      accent="#52B788" />
          </div>

          {/* Role split visual */}
          <div style={{ background:"white", borderRadius:"14px", padding:"24px", boxShadow:"0 2px 12px rgba(0,0,0,0.06)", marginBottom:"20px" }}>
            <h3 style={{ fontSize:"17px", color:"var(--text)", margin:"0 0 18px 0" }}>User Role Breakdown</h3>
            <div style={{ display:"flex", gap:"12px", flexWrap:"wrap" }}>
              {[
                { label:"Donors", count: stats.donors, total: stats.totalUsers, color:"#2D6A4F", bg:"#D8F3DC" },
                { label:"NGOs",   count: stats.ngos,   total: stats.totalUsers, color:"#E76F51", bg:"#FCE8E3" },
              ].map(({ label, count, total, color, bg }) => (
                <div key={label} style={{ flex:1, minWidth:"160px" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"6px" }}>
                    <span style={{ fontSize:"13px", fontWeight:600, color }}>{label}</span>
                    <span style={{ fontSize:"13px", color:"#6B7280" }}>{count} / {total}</span>
                  </div>
                  <div style={{ height:"8px", background:"#F3F4F6", borderRadius:"4px", overflow:"hidden" }}>
                    <div style={{
                      height:"100%", borderRadius:"4px", background: color,
                      width: total > 0 ? `${(count / total) * 100}%` : "0%",
                      transition:"width 0.8s ease",
                    }}/>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Food status breakdown */}
          <div style={{ background:"white", borderRadius:"14px", padding:"24px", boxShadow:"0 2px 12px rgba(0,0,0,0.06)" }}>
            <h3 style={{ fontSize:"17px", color:"var(--text)", margin:"0 0 18px 0" }}>Food Status Breakdown</h3>
            <div style={{ display:"flex", gap:"12px", flexWrap:"wrap" }}>
              {[
                { label:"Available", count: stats.availableFoods, color:"#52B788" },
                { label:"Requested", count: stats.totalDonations - stats.availableFoods - stats.collectedFoods, color:"#F4A261" },
                { label:"Collected", count: stats.collectedFoods, color:"#9CA3AF" },
              ].map(({ label, count, color }) => (
                <div key={label} style={{
                  flex:1, minWidth:"140px", padding:"16px", borderRadius:"10px",
                  background:"#F9FAFB", textAlign:"center",
                }}>
                  <div style={{ fontSize:"24px", fontWeight:800, color, fontFamily:"'Nunito',sans-serif" }}>
                    {Math.max(0, count)}
                  </div>
                  <div style={{ fontSize:"13px", color:"#6B7280", marginTop:"4px" }}>{label}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* ─── USERS TAB ─── */}
      {tab === "users" && (
        <div style={{ background:"white", borderRadius:"14px", boxShadow:"0 2px 12px rgba(0,0,0,0.06)", overflow:"hidden" }}>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse" }}>
              <thead>
                <tr><TH>Name</TH><TH>Email</TH><TH>Role</TH><TH>Joined</TH><TH>Action</TH></tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <TD><strong>{u.name}</strong></TD>
                    <TD muted>{u.email}</TD>
                    <TD><Badge status={u.role}/></TD>
                    <TD muted>{new Date(u.createdAt).toLocaleDateString()}</TD>
                    <TD><DeleteBtn onClick={() => deleteUser(u._id, u.name)} busy={busy === "u" + u._id}/></TD>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {users.length === 0 && (
            <div style={{ textAlign:"center", padding:"40px", color:"#6B7280" }}>No users found</div>
          )}
        </div>
      )}

      {/* ─── DONATIONS TAB ─── */}
      {tab === "donations" && (
        <div style={{ background:"white", borderRadius:"14px", boxShadow:"0 2px 12px rgba(0,0,0,0.06)", overflow:"hidden" }}>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse" }}>
              <thead>
                <tr><TH>Food Name</TH><TH>Quantity</TH><TH>Donor</TH><TH>Location</TH><TH>Expiry</TH><TH>Status</TH><TH>Action</TH></tr>
              </thead>
              <tbody>
                {foods.map((f) => (
                  <tr key={f._id}>
                    <TD><strong>{f.foodName}</strong></TD>
                    <TD muted>{f.quantity}</TD>
                    <TD muted>{f.donorId?.name}</TD>
                    <TD muted>{f.location}</TD>
                    <TD muted>{new Date(f.expiryTime).toLocaleDateString()}</TD>
                    <TD><Badge status={f.status}/></TD>
                    <TD><DeleteBtn onClick={() => deleteDonation(f._id, f.foodName)} busy={busy === "f" + f._id}/></TD>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {foods.length === 0 && (
            <div style={{ textAlign:"center", padding:"40px", color:"#6B7280" }}>No donations found</div>
          )}
        </div>
      )}

      {/* ─── REQUESTS TAB ─── */}
      {tab === "requests" && (
        <div style={{ background:"white", borderRadius:"14px", boxShadow:"0 2px 12px rgba(0,0,0,0.06)", overflow:"hidden" }}>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse" }}>
              <thead>
                <tr><TH>Food</TH><TH>NGO</TH><TH>NGO Email</TH><TH>Requested</TH><TH>Status</TH></tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r._id}>
                    <TD><strong>{r.foodId?.foodName || "Deleted"}</strong></TD>
                    <TD>{r.ngoId?.name}</TD>
                    <TD muted>{r.ngoId?.email}</TD>
                    <TD muted>{new Date(r.createdAt).toLocaleDateString()}</TD>
                    <TD><Badge status={r.status}/></TD>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {requests.length === 0 && (
            <div style={{ textAlign:"center", padding:"40px", color:"#6B7280" }}>No requests found</div>
          )}
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;
