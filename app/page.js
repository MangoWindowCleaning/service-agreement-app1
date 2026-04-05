"use client";
import { useState } from "react";

const SERVICES = [
  "Exterior Window Cleaning",
  "Interior Window Cleaning",
  "Screen Cleaning",
  "Track Cleaning",
  "Hard Water / Mineral Deposit Removal",
  "Solar Panel Cleaning",
];

const C = {
  green: "#14532d",
  cream: "#fff8e7",
  orange: "#ff9b25",
  orangeLight: "#fff3e0",
  greenLight: "#e8f0eb",
  border: "#d4cdb8",
  muted: "#6b6b5a",
  success: "#16a34a",
  successLight: "#dcfce7",
};

const inputStyle = {
  fontFamily: "'DM Sans', sans-serif",
  fontSize: 15,
  padding: "10px 12px",
  border: `1.5px solid ${C.border}`,
  borderRadius: 10,
  background: "#fff",
  color: C.green,
  width: "100%",
  outline: "none",
  boxSizing: "border-box",
};

export default function Home() {
  const [version, setVersion] = useState("v1");
  const [form, setForm] = useState({
    customerName: "",
    phone: "",
    address: "",
    serviceDate: "",
    arrivalWindow: "",
    basePrice: "",
    tax: "",
  });
  const [checkedServices, setCheckedServices] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [sending, setSending] = useState(false);
  const [sentLink, setSentLink] = useState(null);
  const [copied, setCopied] = useState(false);

  const update = (field, val) => setForm((p) => ({ ...p, [field]: val }));
  const toggleService = (s) =>
    setCheckedServices((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  const handlePlan = (plan) =>
    setSelectedPlan((prev) => (prev === plan ? null : plan));

  const base = parseFloat(form.basePrice) || 0;
  const tax = parseFloat(form.tax) || 0;
  const discount =
    version === "v1"
      ? selectedPlan === "biannual"
        ? 50
        : selectedPlan === "quarterly"
        ? 100
        : 0
      : 0;
  const total = Math.max(0, base - discount + tax);

  const handleSend = async () => {
    if (!form.customerName || !form.address || !base) {
      alert("Please fill in customer name, address, and base price.");
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/agreements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          version,
          company_name: "Mango Window Cleaning",
          customer_name: form.customerName,
          phone: form.phone,
          address: form.address,
          service_date: form.serviceDate,
          arrival_window: form.arrivalWindow,
          services: checkedServices,
          selected_plan: selectedPlan,
          base_price: base,
          discount,
          tax,
          total,
        }),
      });
      const data = await res.json();
      if (data.id) {
        const link = `${window.location.origin}/agreement/${data.id}`;
        setSentLink(link);
      }
    } catch (err) {
      alert("Error creating agreement. Please try again.");
    }
    setSending(false);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(sentLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const resetForm = () => {
    setForm({ customerName: "", phone: "", address: "", serviceDate: "", arrivalWindow: "", basePrice: "", tax: "" });
    setCheckedServices([]);
    setSelectedPlan(null);
    setSentLink(null);
    setCopied(false);
  };

  if (sentLink) {
    return (
      <div style={{ fontFamily: "'DM Sans', sans-serif", maxWidth: 640, margin: "0 auto", padding: "60px 16px", textAlign: "center" }}>
        <img src="/logo.png" alt="Mango Window Cleaning" style={{ width: 80, height: 80, borderRadius: "50%", marginBottom: 16 }} />
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, marginBottom: 8, color: C.green }}>Agreement Created</h2>
        <p style={{ color: C.muted, fontSize: 14, marginBottom: 28 }}>
          Send this link to <strong style={{ color: C.green }}>{form.customerName}</strong> via text or email. When they sign and approve, you'll see it on your dashboard.
        </p>
        <div style={{ background: "#fff", border: `2px solid ${C.green}`, borderRadius: 10, padding: 16, marginBottom: 20, wordBreak: "break-all", fontSize: 14, color: C.orange, fontWeight: 500 }}>
          {sentLink}
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          <button onClick={copyLink} style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 700, padding: "12px 32px", background: C.green, color: "#fff", border: "none", borderRadius: 10, cursor: "pointer" }}>
            {copied ? "Copied!" : "Copy Link"}
          </button>
          <button onClick={resetForm} style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 600, padding: "12px 32px", background: "#fff", color: C.green, border: `1.5px solid ${C.border}`, borderRadius: 10, cursor: "pointer" }}>
            Create Another
          </button>
          <a href="/dashboard" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 600, padding: "12px 32px", background: "#fff", color: C.green, border: `1.5px solid ${C.border}`, borderRadius: 10, cursor: "pointer", textDecoration: "none", display: "inline-block" }}>
            View Dashboard
          </a>
        </div>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", background: C.cream, color: C.green, minHeight: "100vh" }}>
      <div style={{ maxWidth: 640, margin: "0 auto", padding: "24px 16px 80px" }}>
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
          <a href="/dashboard" style={{ fontSize: 13, fontWeight: 600, color: C.orange, textDecoration: "none" }}>Dashboard →</a>
        </div>

        <div style={{ display: "flex", background: C.greenLight, borderRadius: 10, padding: 4, marginBottom: 28 }}>
          {[
            { id: "v1", label: "Standard (Discounts)" },
            { id: "v2", label: "Compact (No Discounts)" },
          ].map((v) => (
            <button key={v.id} onClick={() => { setVersion(v.id); if (v.id === "v2") setSelectedPlan(null); }} style={{ flex: 1, padding: "10px 8px", border: "none", borderRadius: 8, background: version === v.id ? C.green : "transparent", color: version === v.id ? "#fff" : C.muted, fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>{v.label}</button>
          ))}
        </div>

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
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Customer Name"><input style={inputStyle} placeholder="Full name" value={form.customerName} onChange={(e) => update("customerName", e.target.value)} /></Field>
            <Field label="Phone"><input style={inputStyle} placeholder="(000) 000-0000" value={form.phone} onChange={(e) => update("phone", e.target.value)} /></Field>
            <Field label="Service Address" full><input style={inputStyle} placeholder="Full address" value={form.address} onChange={(e) => update("address", e.target.value)} /></Field>
            <Field label="Service Date"><input type="date" style={inputStyle} value={form.serviceDate} onChange={(e) => update("serviceDate", e.target.value)} /></Field>
            <Field label="Arrival Window">
              <select style={{ ...inputStyle, appearance: "auto" }} value={form.arrivalWindow} onChange={(e) => update("arrivalWindow", e.target.value)}>
                <option value="">Select time</option>
                <option>8:00 AM – 10:00 AM</option>
                <option>10:00 AM – 12:00 PM</option>
                <option>12:00 PM – 2:00 PM</option>
                <option>2:00 PM – 4:00 PM</option>
              </select>
            </Field>
          </div>
        </Section>

        <Section label="Services Included">
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {SERVICES.map((s) => {
              const checked = checkedServices.includes(s);
              return (
                <div key={s} onClick={() => toggleService(s)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", background: checked ? C.greenLight : "#fff", border: `1.5px solid ${checked ? C.green : C.border}`, borderRadius: 10, cursor: "pointer", userSelect: "none" }}>
                  <div style={{ width: 22, height: 22, border: `2px solid ${checked ? C.green : C.border}`, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", background: checked ? C.green : "transparent", color: "#fff", fontSize: 13, fontWeight: 700, flexShrink: 0 }}>{checked && "✓"}</div>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>{s}</span>
                </div>
              );
            })}
          </div>
        </Section>

        <Section label="Our Guarantees">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <GCard icon="🌧" title="7-Day Rain Guarantee" desc="If it rains within 7 days, we re-clean exterior windows free of charge." />
            <GCard icon="✦" title="100% Satisfaction" desc="Not happy? Contact us within 48 hours and we'll return at no charge." />
          </div>
        </Section>

        <Section label="Recurring Service Plans">
          <p style={{ fontSize: 13, color: C.muted, marginBottom: 12 }}>
            {version === "v1" ? "Lock in savings with a recurring plan." : "Keep your windows spotless year-round."} Select one if interested — or leave blank for a one-time service.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <PlanCard freq="Bi-Annual" detail="2 cleanings per year" selected={selectedPlan === "biannual"} onClick={() => handlePlan("biannual")} version={version} savingText={version === "v1" ? "$50 off each cleaning" : null} totalText={version === "v1" ? "Save $100/year" : null} benefitText={version === "v2" ? "Priority scheduling & consistent results all year" : null} />
            <PlanCard freq="Quarterly" detail="4 cleanings per year" selected={selectedPlan === "quarterly"} onClick={() => handlePlan("quarterly")} version={version} savingText={version === "v1" ? "$100 off each cleaning" : null} totalText={version === "v1" ? "Save $400/year" : null} benefitText={version === "v2" ? "Always-clean windows with seasonal maintenance built in" : null} />
          </div>
        </Section>

        <Section label="Pricing">
          <div style={{ background: "#fff", border: `2px solid ${C.green}`, borderRadius: 10, padding: 20 }}>
            <PriceRow label="Base Service">
              <input style={{ ...inputStyle, width: 90, textAlign: "right", padding: "4px 8px", fontSize: 14 }} value={form.basePrice} onChange={(e) => update("basePrice", e.target.value)} placeholder="0.00" />
            </PriceRow>
            {discount > 0 && (
              <PriceRow label={`${selectedPlan === "biannual" ? "Bi-Annual" : "Quarterly"} Discount`} color={C.orange}>
                <span style={{ fontSize: 14, fontWeight: 600, color: C.orange }}>– ${discount.toFixed(2)}</span>
              </PriceRow>
            )}
            <PriceRow label="Tax">
              <input style={{ ...inputStyle, width: 90, textAlign: "right", padding: "4px 8px", fontSize: 14 }} value={form.tax} onChange={(e) => update("tax", e.target.value)} placeholder="0.00" />
            </PriceRow>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: `2px solid ${C.green}`, marginTop: 8, paddingTop: 14, fontWeight: 700, fontSize: 20 }}>
              <span>Total</span><span>${total.toFixed(2)}</span>
            </div>
          </div>
        </Section>

        <Section label="Cancellation & Reschedule Policy">
          <div style={{ background: "#fff", border: `1.5px solid ${C.border}`, borderRadius: 10, padding: "18px 20px", fontSize: 13, color: C.muted, lineHeight: 1.75 }}>
            <p><strong style={{ color: C.green }}>Reschedule / Cancellation:</strong> We ask for at least 24 hours' notice. Cancellations under 24 hours may be subject to a $50 fee.</p><br />
            <p><strong style={{ color: C.green }}>Access:</strong> Please ensure all areas in the scope of work are accessible on the day of service.</p><br />
            <p><strong style={{ color: C.green }}>Scope Limitation:</strong> Only the services checked above are included. Any additional work must be quoted and approved separately.</p>
          </div>
        </Section>

        <div style={{ textAlign: "center", padding: "28px 0" }}>
          <button onClick={handleSend} disabled={sending} style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 16, fontWeight: 700, padding: "14px 48px", background: C.orange, color: "#fff", border: "none", borderRadius: 10, cursor: sending ? "wait" : "pointer", opacity: sending ? 0.6 : 1, boxShadow: "0 2px 10px rgba(255,155,37,0.3)" }}>
            {sending ? "Creating..." : "Create & Get Link"}
          </button>
          <p style={{ fontSize: 12, color: C.muted, marginTop: 10 }}>Creates a unique link you can text or email to your customer</p>
        </div>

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

function Field({ label, children, full }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, ...(full ? { gridColumn: "1 / -1" } : {}) }}>
      <label style={{ fontSize: 12, fontWeight: 600, color: C.muted }}>{label}</label>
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

function PlanCard({ freq, detail, selected, onClick, savingText, totalText, benefitText }) {
  return (
    <div onClick={onClick} style={{ background: selected ? C.orangeLight : "#fff", border: `2px solid ${selected ? C.orange : C.border}`, borderRadius: 10, padding: "18px 16px", cursor: "pointer", userSelect: "none" }}>
      <div style={{ fontSize: 15, fontWeight: 700, color: C.green, marginBottom: 2 }}>{freq}</div>
      <div style={{ fontSize: 12, color: C.muted, marginBottom: 8 }}>{detail}</div>
      {savingText && <span style={{ display: "inline-block", background: C.orange, color: "#fff", fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20 }}>{savingText}</span>}
      {totalText && <div style={{ fontSize: 11, color: C.muted, marginTop: 6 }}>{totalText}</div>}
      {benefitText && <div style={{ fontSize: 12, color: C.green, fontWeight: 500, lineHeight: 1.5 }}>{benefitText}</div>}
    </div>
  );
}

function PriceRow({ label, children, color }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", fontSize: 14, color: color || "inherit" }}>
      <span>{label}</span>
      <span style={{ display: "flex", alignItems: "center", gap: 4 }}>{children ? <>$ {children}</> : null}</span>
    </div>
  );
}
