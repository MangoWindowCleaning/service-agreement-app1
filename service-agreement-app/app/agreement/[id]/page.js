"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";

const C = { green: "#14532d", cream: "#fff8e7", orange: "#ff9b25", orangeLight: "#fff3e0", greenLight: "#e8f0eb", border: "#d4cdb8", muted: "#6b6b5a", success: "#16a34a", successLight: "#dcfce7" };

export default function AgreementPage() {
  const params = useParams();
  const [agreement, setAgreement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [approved, setApproved] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const ctxRef = useRef(null);

  useEffect(() => {
    fetch(`/api/agreements/${params.id}`).then((r) => r.json()).then((data) => { if (data.error) setError(data.error); else setAgreement(data); setLoading(false); }).catch(() => { setError("Could not load agreement."); setLoading(false); });
  }, [params.id]);

  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    const ctx = canvas.getContext("2d");
    ctx.scale(2, 2);
    ctx.strokeStyle = C.green;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctxRef.current = ctx;
  }, []);

  useEffect(() => {
    if (agreement && agreement.status !== "approved") {
      setTimeout(setupCanvas, 100);
      window.addEventListener("resize", setupCanvas);
      return () => window.removeEventListener("resize", setupCanvas);
    }
  }, [agreement, setupCanvas]);

  const getPos = (e) => { const rect = canvasRef.current.getBoundingClientRect(); const t = e.touches ? e.touches[0] : e; return { x: t.clientX - rect.left, y: t.clientY - rect.top }; };
  const startDraw = (e) => { e.preventDefault(); drawingRef.current = true; ctxRef.current?.beginPath(); const p = getPos(e); ctxRef.current?.moveTo(p.x, p.y); };
  const draw = (e) => { e.preventDefault(); if (!drawingRef.current) return; const p = getPos(e); ctxRef.current?.lineTo(p.x, p.y); ctxRef.current?.stroke(); };
  const endDraw = () => { drawingRef.current = false; };
  const clearSig = () => { const ctx = ctxRef.current; const canvas = canvasRef.current; if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height); };

  const handleApprove = async () => {
    const sigData = canvasRef.current?.toDataURL("image/png") || "";
    setSubmitting(true);
    try {
      const res = await fetch(`/api/agreements/${params.id}/approve`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ signature_data: sigData }) });
      const data = await res.json();
      if (data.success) { setApproved(true); setAgreement((prev) => ({ ...prev, status: "approved" })); }
    } catch (err) { alert("Error approving. Please try again."); }
    setSubmitting(false);
  };

  if (loading) return <div style={{ fontFamily: "'DM Sans', sans-serif", textAlign: "center", padding: 80, color: C.muted }}>Loading agreement...</div>;
  if (error) return <div style={{ fontFamily: "'DM Sans', sans-serif", textAlign: "center", padding: 80, color: C.muted }}>{error}</div>;

  const a = agreement;
  const services = a.services || [];
  const isApproved = a.status === "approved" || approved;
  const planLabel = a.selected_plan === "biannual" ? "Bi-Annual (2x/year)" : a.selected_plan === "quarterly" ? "Quarterly (4x/year)" : "One-Time Service";

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", background: C.cream, color: C.green, minHeight: "100vh" }}>
      <div style={{ maxWidth: 640, margin: "0 auto", padding: "24px 16px 80px" }}>
        <div style={{ textAlign: "center", padding: "24px 0 28px", borderBottom: `2px solid ${C.green}`, marginBottom: 36 }}>
          <img src="/logo.png" alt="Mango Window Cleaning" style={{ width: 90, height: 90, borderRadius: "50%", marginBottom: 12 }} />
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, fontWeight: 700, color: C.green }}>Mango Window Cleaning</div>
          <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 3, color: C.muted, fontWeight: 600, marginTop: 6 }}>Service Agreement</div>
        </div>

        <Section label="What We Do">
          <div style={{ background: "#fff", border: `1.5px solid ${C.border}`, borderRadius: 10, padding: "18px 20px", fontSize: 14, color: "#4a4a3e", lineHeight: 1.75 }}>
            Every service includes a thorough cleaning of all <strong style={{ color: C.green }}>glass surfaces, window frames, and sills</strong> as standard practice. We use professional-grade tools and purified water techniques to deliver a streak-free, spotless finish on every window. Our team takes care to protect your property throughout the process, and we leave every area we touch cleaner than we found it.
          </div>
        </Section>

        <Section label="Customer Information">
          <div style={{ background: "#fff", border: `1.5px solid ${C.border}`, borderRadius: 10, padding: "14px 18px" }}>
            {[["Name", a.customer_name], ["Phone", a.phone], ["Address", a.address], ["Service Date", a.service_date], ["Arrival Window", a.arrival_window]].filter(([, v]) => v).map(([label, value]) => (
              <div key={label} style={{ display: "flex", padding: "6px 0", fontSize: 14 }}>
                <span style={{ color: C.muted, fontWeight: 600, minWidth: 120, fontSize: 12 }}>{label}</span>
                <span style={{ fontWeight: 500 }}>{value}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section label="Services Included">
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {services.map((s) => (
              <div key={s} style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", background: C.greenLight, border: `1.5px solid ${C.green}`, borderRadius: 10 }}>
                <div style={{ width: 22, height: 22, background: C.green, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 13, fontWeight: 700, flexShrink: 0 }}>✓</div>
                <span style={{ fontSize: 14, fontWeight: 500 }}>{s}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section label="Our Guarantees">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <GCard icon="🌧" title="7-Day Rain Guarantee" desc="If it rains within 7 days, we re-clean exterior windows free of charge." />
            <GCard icon="✦" title="100% Satisfaction" desc="Not happy? Contact us within 48 hours and we'll return at no charge." />
          </div>
        </Section>

        {a.selected_plan && (
          <Section label="Service Plan">
            <div style={{ background: C.orangeLight, border: `2px solid ${C.orange}`, borderRadius: 10, padding: "16px 18px" }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: C.green }}>{planLabel}</div>
              {a.discount > 0 && <div style={{ fontSize: 13, color: C.orange, fontWeight: 600, marginTop: 4 }}>${a.discount} off this cleaning</div>}
            </div>
          </Section>
        )}

        <Section label="Pricing">
          <div style={{ background: "#fff", border: `2px solid ${C.green}`, borderRadius: 10, padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", fontSize: 14 }}><span>Base Service</span><span>${parseFloat(a.base_price).toFixed(2)}</span></div>
            {a.discount > 0 && <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", fontSize: 14, color: C.orange }}><span>Plan Discount</span><span>– ${parseFloat(a.discount).toFixed(2)}</span></div>}
            <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", fontSize: 14 }}><span>Tax</span><span>${parseFloat(a.tax).toFixed(2)}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between", borderTop: `2px solid ${C.green}`, marginTop: 8, paddingTop: 14, fontWeight: 700, fontSize: 20 }}><span>Total</span><span>${parseFloat(a.total).toFixed(2)}</span></div>
          </div>
        </Section>

        <Section label="Cancellation & Reschedule Policy">
          <div style={{ background: "#fff", border: `1.5px solid ${C.border}`, borderRadius: 10, padding: "18px 20px", fontSize: 13, color: C.muted, lineHeight: 1.75 }}>
            <p><strong style={{ color: C.green }}>Reschedule / Cancellation:</strong> We ask for at least 24 hours' notice. Cancellations under 24 hours may be subject to a $50 fee.</p><br />
            <p><strong style={{ color: C.green }}>Access:</strong> Please ensure all areas in the scope of work are accessible on the day of service.</p><br />
            <p><strong style={{ color: C.green }}>Scope Limitation:</strong> Only the services listed above are included. Additional work must be quoted and approved separately.</p>
          </div>
        </Section>

        {isApproved ? (
          <div style={{ background: C.successLight, border: `2px solid ${C.success}`, borderRadius: 10, padding: 24, textAlign: "center", marginTop: 8 }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: C.success }}>✓ Agreement Approved</div>
            <p style={{ fontSize: 13, color: C.muted, marginTop: 6 }}>{a.approved_at ? `Approved on ${new Date(a.approved_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}` : "Just now"}</p>
          </div>
        ) : (
          <>
            <Section label="Your Signature">
              <div style={{ background: "#fff", border: `1.5px solid ${C.border}`, borderRadius: 10, padding: 20, textAlign: "center" }}>
                <canvas ref={canvasRef} onMouseDown={startDraw} onMouseMove={draw} onMouseUp={endDraw} onMouseLeave={endDraw} onTouchStart={startDraw} onTouchMove={draw} onTouchEnd={endDraw} style={{ width: "100%", height: 120, border: `1.5px dashed ${C.border}`, borderRadius: 8, cursor: "crosshair", touchAction: "none" }} />
                <p style={{ fontSize: 12, color: C.muted, marginTop: 8 }}>Sign above to approve</p>
                <button onClick={clearSig} style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, padding: "6px 14px", borderRadius: 6, border: `1px solid ${C.border}`, background: "#fff", cursor: "pointer", fontWeight: 500, marginTop: 8 }}>Clear</button>
              </div>
            </Section>
            <div style={{ textAlign: "center", padding: "28px 0" }}>
              <button onClick={handleApprove} disabled={submitting} style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 16, fontWeight: 700, padding: "14px 48px", background: C.success, color: "#fff", border: "none", borderRadius: 10, cursor: submitting ? "wait" : "pointer", opacity: submitting ? 0.6 : 1, boxShadow: "0 2px 10px rgba(22,163,74,0.3)" }}>
                {submitting ? "Approving..." : "Approve & Confirm"}
              </button>
            </div>
          </>
        )}

        <div style={{ textAlign: "center", paddingTop: 24, borderTop: `1px solid ${C.border}`, marginTop: 16 }}>
          <p style={{ fontSize: 11, color: C.muted }}>This is a service agreement outlining the scope of work — not a binding contract.</p>
        </div>
      </div>
    </div>
  );
}

function Section({ label, children }) {
  return (
    <div style={{ marginBottom: 32 }}>
      <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: 2.5, color: C.muted, fontWeight: 600, marginBottom: 14, display: "flex", alignItems: "center", gap: 10 }}>
        {label}<span style={{ flex: 1, height: 1, background: C.border, display: "block" }} />
      </div>
      {children}
    </div>
  );
}

function GCard({ icon, title, desc }) {
  return (
    <div style={{ background: "#fff", border: `1.5px solid ${C.border}`, borderRadius: 10, padding: 16, textAlign: "center" }}>
      <div style={{ fontSize: 24, marginBottom: 6 }}>{icon}</div>
      <div style={{ fontSize: 13, fontWeight: 700, color: C.green, marginBottom: 2 }}>{title}</div>
      <div style={{ fontSize: 11, color: C.muted, lineHeight: 1.5 }}>{desc}</div>
    </div>
  );
}
