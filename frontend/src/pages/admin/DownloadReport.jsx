import React, { useState, useEffect } from "react";
import API from "../../api/axios";

const DownloadReport = () => {
  const [loading,  setLoading]  = useState(false);
  const [stats,    setStats]    = useState(null);
  const [users,    setUsers]    = useState([]);
  const [foods,    setFoods]    = useState([]);
  const [requests, setRequests] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [error,    setError]    = useState("");
  const [success,  setSuccess]  = useState("");

  // Load all data when page opens
  useEffect(() => {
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
      } catch (err) {
        setError("Failed to load data: " + (err.response?.data?.message || err.message));
      } finally {
        setFetching(false);
      }
    };
    fetchAll();
  }, []);

  const downloadPDF = async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      // ── Dynamic import jsPDF ─────────────────────────────
      let jsPDF, autoTable;

      try {
        const mod1 = await import("jspdf");
        jsPDF = mod1.jsPDF || mod1.default;
        const mod2 = await import("jspdf-autotable");
        autoTable = mod2.default || mod2;
      } catch (e) {
        setError("❌ jsPDF not installed. Run: npm install jspdf jspdf-autotable  in your frontend folder, then restart npm run dev");
        setLoading(false);
        return;
      }

      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const W   = doc.internal.pageSize.getWidth();
      const now = new Date().toLocaleString();

      const addHeader = (pageNum) => {
        doc.setFillColor(29, 67, 50);
        doc.rect(0, 0, W, 20, "F");
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(12);
        doc.setFont("helvetica", "bold");
        doc.text("FoodShare — Smart Food Sharing & Donation Platform", 14, 9);
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.text(`Generated: ${now}`, 14, 16);
        doc.text(`Page ${pageNum}`, W - 22, 16);
        doc.setTextColor(30, 30, 30);
      };

      const sectionTitle = (title, y, color = [29, 67, 50]) => {
        doc.setFillColor(...color);
        doc.rect(14, y, W - 28, 8, "F");
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text(title, 18, y + 5.5);
        doc.setTextColor(30, 30, 30);
        return y + 12;
      };

      // ══ PAGE 1 — Statistics ══════════════════════════════
      addHeader(1);

      doc.setFontSize(22);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(29, 67, 50);
      doc.text("Admin Report", W / 2, 36, { align: "center" });
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100, 100, 100);
      doc.text("Smart Food Sharing & Donation Platform", W / 2, 44, { align: "center" });
      doc.setDrawColor(82, 183, 136);
      doc.setLineWidth(0.8);
      doc.line(14, 49, W - 14, 49);

      let y = sectionTitle("SYSTEM STATISTICS", 54);

      const cardW = (W - 28 - 6) / 2;
      const statItems = [
        { label: "Total Users",     value: stats?.totalUsers     || 0, sub: `${stats?.donors||0} Donors · ${stats?.ngos||0} NGOs` },
        { label: "Total Donations", value: stats?.totalDonations || 0, sub: `${stats?.availableFoods||0} still available` },
        { label: "Total Requests",  value: stats?.totalRequests  || 0, sub: `${stats?.pendingRequests||0} pending` },
        { label: "Collected Foods", value: stats?.collectedFoods || 0, sub: "Successfully handed over" },
      ];
      statItems.forEach((s, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const cx  = 14 + col * (cardW + 6);
        const cy  = y + row * 28;
        doc.setFillColor(248, 244, 239);
        doc.roundedRect(cx, cy, cardW, 24, 3, 3, "F");
        doc.setDrawColor(216, 243, 220);
        doc.roundedRect(cx, cy, cardW, 24, 3, 3, "S");
        doc.setFontSize(20);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(29, 67, 50);
        doc.text(String(s.value), cx + 6, cy + 13);
        doc.setFontSize(9);
        doc.setTextColor(45, 106, 79);
        doc.text(s.label, cx + 6, cy + 19);
        doc.setFontSize(7);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(107, 114, 128);
        doc.text(s.sub, cx + 6, cy + 23);
      });
      y += 62;

      y = sectionTitle("USER ROLE BREAKDOWN", y, [45, 106, 79]);
      autoTable(doc, {
        startY: y,
        head: [["Role", "Count", "Percentage"]],
        body: [
          ["Donor", String(stats?.donors||0), `${Math.round(((stats?.donors||0)/(stats?.totalUsers||1))*100)}%`],
          ["NGO",   String(stats?.ngos||0),   `${Math.round(((stats?.ngos||0)/(stats?.totalUsers||1))*100)}%`],
          ["Total", String(stats?.totalUsers||0), "100%"],
        ],
        margin: { left: 14, right: 14 },
        headStyles: { fillColor: [45,106,79], textColor: 255, fontStyle: "bold", fontSize: 9 },
        bodyStyles: { fontSize: 9 },
        alternateRowStyles: { fillColor: [248,244,239] },
      });
      y = doc.lastAutoTable.finalY + 10;

      y = sectionTitle("FOOD STATUS BREAKDOWN", y, [82,183,136]);
      autoTable(doc, {
        startY: y,
        head: [["Status", "Count"]],
        body: [
          ["Available", String(stats?.availableFoods||0)],
          ["Requested", String(Math.max(0,(stats?.totalDonations||0)-(stats?.availableFoods||0)-(stats?.collectedFoods||0)))],
          ["Collected", String(stats?.collectedFoods||0)],
          ["Total",     String(stats?.totalDonations||0)],
        ],
        margin: { left: 14, right: 14 },
        headStyles: { fillColor: [82,183,136], textColor: 255, fontStyle: "bold", fontSize: 9 },
        bodyStyles: { fontSize: 9 },
        alternateRowStyles: { fillColor: [248,244,239] },
      });

      // ══ PAGE 2 — Users ═══════════════════════════════════
      doc.addPage();
      addHeader(2);
      sectionTitle("ALL REGISTERED USERS", 26, [29,67,50]);
      autoTable(doc, {
        startY: 40,
        head: [["#","Name","Email","Role","Joined"]],
        body: users.map((u,i) => [
          i+1, u.name, u.email, u.role,
          new Date(u.createdAt).toLocaleDateString(),
        ]),
        margin: { left:14, right:14 },
        headStyles: { fillColor:[29,67,50], textColor:255, fontStyle:"bold", fontSize:8 },
        bodyStyles: { fontSize:8 },
        alternateRowStyles: { fillColor:[248,244,239] },
        columnStyles: { 0:{cellWidth:10,halign:"center"}, 3:{halign:"center"} },
        didDrawPage: (d) => addHeader(d.pageNumber+1),
      });

      // ══ PAGE 3 — Donations ════════════════════════════════
      doc.addPage();
      addHeader(doc.internal.getNumberOfPages());
      sectionTitle("ALL FOOD DONATIONS", 26, [231,111,81]);
      autoTable(doc, {
        startY: 40,
        head: [["#","Food Name","Quantity","Donor","Location","Expiry","Status"]],
        body: foods.map((f,i) => [
          i+1, f.foodName, f.quantity,
          f.donorId?.name||"Unknown",
          (f.location||"").substring(0,18),
          new Date(f.expiryTime).toLocaleDateString(),
          f.status,
        ]),
        margin: { left:14, right:14 },
        headStyles: { fillColor:[231,111,81], textColor:255, fontStyle:"bold", fontSize:7 },
        bodyStyles: { fontSize:7 },
        alternateRowStyles: { fillColor:[248,244,239] },
        columnStyles: { 0:{cellWidth:8,halign:"center"}, 6:{halign:"center"} },
        didDrawPage: (d) => addHeader(d.pageNumber+1),
      });

      // ══ PAGE 4 — Requests ═════════════════════════════════
      doc.addPage();
      addHeader(doc.internal.getNumberOfPages());
      sectionTitle("ALL FOOD REQUESTS", 26, [244,162,97]);
      autoTable(doc, {
        startY: 40,
        head: [["#","Food Name","NGO Name","NGO Email","Date","Status"]],
        body: requests.map((r,i) => [
          i+1,
          r.foodId?.foodName||"Deleted",
          r.ngoId?.name||"Unknown",
          r.ngoId?.email||"-",
          new Date(r.createdAt).toLocaleDateString(),
          r.status,
        ]),
        margin: { left:14, right:14 },
        headStyles: { fillColor:[244,162,97], textColor:255, fontStyle:"bold", fontSize:8 },
        bodyStyles: { fontSize:8 },
        alternateRowStyles: { fillColor:[248,244,239] },
        columnStyles: { 0:{cellWidth:8,halign:"center"}, 5:{halign:"center"} },
        didDrawPage: (d) => addHeader(d.pageNumber+1),
      });

      // ── Footer on every page ──────────────────────────────
      const total = doc.internal.getNumberOfPages();
      for (let p = 1; p <= total; p++) {
        doc.setPage(p);
        doc.setFontSize(7);
        doc.setFont("helvetica","normal");
        doc.setTextColor(156,163,175);
        doc.text(
          "FoodShare Platform — Confidential Admin Report",
          W/2, doc.internal.pageSize.getHeight()-6,
          { align:"center" }
        );
      }

      // ── Download ──────────────────────────────────────────
      const filename = `FoodShare_Report_${new Date().toISOString().slice(0,10)}.pdf`;
      doc.save(filename);
      setSuccess(`✅ "${filename}" downloaded to your Downloads folder!`);

    } catch (err) {
      console.error("PDF Error:", err);
      setError("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // ── Loading screen while fetching data ───────────────────
  if (fetching) return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"60vh", flexDirection:"column", gap:"16px" }}>
      <div style={{ fontSize:"40px" }}>📊</div>
      <p style={{ color:"#6B7280", fontSize:"15px" }}>Loading dashboard data...</p>
    </div>
  );

  // ── Main UI ───────────────────────────────────────────────
  return (
    <div style={{ maxWidth:"700px", margin:"40px auto", padding:"0 20px" }}>

      <div style={{ marginBottom:"28px" }}>
        <h2 style={{ fontSize:"30px", color:"var(--text)", margin:0 }}>📊 Download Report</h2>
        <p style={{ color:"var(--muted)", marginTop:"4px", fontSize:"14px" }}>
          Generate a full PDF report of all platform data
        </p>
      </div>

      {/* Error */}
      {error && (
        <div style={{ background:"#FEE2E2", color:"#991B1B", padding:"14px 16px", borderRadius:"10px", marginBottom:"20px", fontSize:"13px", fontWeight:600, lineHeight:1.6 }}>
          {error}
        </div>
      )}

      {/* Success */}
      {success && (
        <div style={{ background:"#D8F3DC", color:"#1B4332", padding:"14px 16px", borderRadius:"10px", marginBottom:"20px", fontSize:"13px", fontWeight:600 }}>
          {success}
        </div>
      )}

      {/* Stats preview */}
      {stats && (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"12px", marginBottom:"24px" }}>
          {[
            { label:"Users",     value: stats.totalUsers     || 0, color:"#2D6A4F" },
            { label:"Donations", value: stats.totalDonations || 0, color:"#E76F51" },
            { label:"Requests",  value: stats.totalRequests  || 0, color:"#F4A261" },
            { label:"Collected", value: stats.collectedFoods || 0, color:"#52B788" },
          ].map(s => (
            <div key={s.label} style={{
              background:"white", borderRadius:"12px", padding:"16px",
              boxShadow:"0 2px 10px rgba(0,0,0,0.06)",
              borderTop:`3px solid ${s.color}`, textAlign:"center",
            }}>
              <div style={{ fontSize:"26px", fontWeight:800, color:s.color }}>{s.value}</div>
              <div style={{ fontSize:"12px", color:"#6B7280", marginTop:"2px" }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Report card */}
      <div style={{ background:"white", borderRadius:"16px", boxShadow:"0 4px 20px rgba(0,0,0,0.08)", overflow:"hidden" }}>

        {/* Green header */}
        <div style={{ background:"linear-gradient(135deg,#1B4332,#2D6A4F)", padding:"28px 28px 24px", color:"white" }}>
          <div style={{ fontSize:"40px", marginBottom:"10px" }}>📄</div>
          <h3 style={{ margin:0, fontSize:"20px" }}>FoodShare Admin Report</h3>
          <p style={{ margin:"6px 0 0", opacity:0.8, fontSize:"13px" }}>
            4-page PDF — statistics, users, donations and requests
          </p>
        </div>

        {/* Contents list */}
        <div style={{ padding:"24px 28px" }}>
          {[
            { icon:"📊", page:"Page 1", title:"Statistics Dashboard", desc:`${stats?.totalUsers||0} users · ${stats?.totalDonations||0} donations · ${stats?.totalRequests||0} requests` },
            { icon:"👥", page:"Page 2", title:"All Users",            desc:`${users.length} registered users (Donors + NGOs)` },
            { icon:"🍱", page:"Page 3", title:"All Food Donations",   desc:`${foods.length} food listings with status` },
            { icon:"📋", page:"Page 4", title:"All Requests",         desc:`${requests.length} NGO requests with status` },
          ].map(item => (
            <div key={item.page} style={{ display:"flex", gap:"14px", alignItems:"flex-start", padding:"12px 14px", background:"#F9FAFB", borderRadius:"10px", marginBottom:"10px" }}>
              <span style={{ fontSize:"22px", flexShrink:0 }}>{item.icon}</span>
              <div>
                <div style={{ fontWeight:700, fontSize:"13px", color:"#1A1A2E" }}>{item.page} — {item.title}</div>
                <div style={{ fontSize:"12px", color:"#6B7280", marginTop:"2px" }}>{item.desc}</div>
              </div>
            </div>
          ))}

          

          {/* Download button */}
          <button
            onClick={downloadPDF}
            disabled={loading}
            style={{
              width:"100%", padding:"16px", border:"none", borderRadius:"12px",
              background: loading ? "#94A3B8" : "linear-gradient(135deg,#1B4332,#2D6A4F)",
              color:"white", fontSize:"16px", fontWeight:700,
              cursor: loading ? "not-allowed" : "pointer",
              fontFamily:"'Nunito',sans-serif",
              display:"flex", alignItems:"center", justifyContent:"center", gap:"10px",
              transition:"opacity 0.2s",
            }}
          >
            {loading
              ? <><span>⏳</span> Generating PDF...</>
              : <><span>📥</span> Download Full Report as PDF</>
            }
          </button>
        </div>
      </div>
    </div>
  );
};

export default DownloadReport;