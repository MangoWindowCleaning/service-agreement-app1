"use client";
import { useState, useEffect } from "react";

const C = { green: "#14532d", cream: "#fff8e7", orange: "#ff9b25", border: "#d4cdb8", muted: "#6b6b5a", success: "#16a34a" };

export default function Dashboard() {
  const [agreements, setAgreements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/agreements").then((r) => r.json()).then((data) => { setAgreements(data.agreements || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const pending = agreements.filter((a) => a.status === "pending").length;
  const approved = agreements.filter((a) => a.status === "approved").length;
  const totalRevenue = agreements.filter((a) => a.status === "approved").reduce((sum, a) => sum + parseFloat(a.total || 0), 0);

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", background: C.cream, color: C.green, minHeight: "100vh" }}>
      <div style={{ maxWidth: 800, margin: "0 auto", padding: "24px 16px 80px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <img src="/logo.png" alt="Mango" style={{ width: 40, height: 40, borderRadius: "50%" }} />
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, fontWeight: 700, margin: 0 }}>Agreements</h1>
            </div>
          </div>
          <a href="/" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 700, padding: "10px 24px", background: C.orange, color: "#fff", border: "none", borderRadius: 10, textDecoration: "none", display: "inline-block" }}>+ New</a>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 28 }}>
          <div style={{ background: "#fff", border: `1.5px solid ${C.border}`, borderRadius: 10, padding: "14px 16px", textAlign: "center" }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: C.green }}>{agreements.length}</div>
            <div style={{ fontSize: 11, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>Total</div>
          </div>
          <div style={{ background: "#fff", border: `1.5px solid ${C.border}`, borderRadius: 10, padding: "14px 16px", textAlign: "center" }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: C.orange }}>{pending}</div>
            <div style={{ fontSize: 11, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>Pending</div>
          </div>
          <div style={{ background: "#fff", border: `1.5px solid ${C.border}`, borderRadius: 10, padding: "14px 16px", textAlign: "center" }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: C.success }}>{approved}</div>
            <div style={{ fontSize: 11, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>Approved</div>
          </div>
        </div>

        {loading ? (
          <p style={{ textAlign: "center", color: C.muted, padding: 40 }}>Loading...</p>
        ) : agreements.length === 0 ? (
          <div style={{ textAlign: "center", padding: 60, color: C.muted }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
            <p style={{ fontSize: 15, fontWeight: 500 }}>No agreements yet</p>
            <p style={{ fontSize: 13, marginTop: 4 }}>Create your first one to get started.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {agreements.map((a) => (
              <div key={a.id} style={{ background: "#fff", border: `1.5px solid ${C.border}`, borderRadius: 10, padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{a.customer_name || "No name"}</div>
                  <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{a.address || "No address"}</div>
                  <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>
                    {a.service_date || "No date"} · ${parseFloat(a.total || 0).toFixed(2)}
                    {a.selected_plan && <span style={{ marginLeft: 8, color: C.orange, fontWeight: 600 }}>{a.selected_plan === "biannual" ? "Bi-Annual" : "Quarterly"}</span>}
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, padding: "4px 12px", borderRadius: 20, background: a.status === "approved" ? "#dcfce7" : "#fff3e0", color: a.status === "approved" ? C.success : "#d97706" }}>
                    {a.status === "approved" ? "Approved" : "Pending"}
                  </span>
                  <button onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/agreement/${a.id}`); alert("Link copied!"); }} style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 600, padding: "6px 14px", background: "#fff", color: C.green, border: `1.5px solid ${C.border}`, borderRadius: 8, cursor: "pointer" }}>
                    Copy Link
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
