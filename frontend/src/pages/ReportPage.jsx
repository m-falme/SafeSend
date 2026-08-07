import { useState } from "react";

function ReportPage() {
  const [formData, setFormData] = useState({
    till_number: "",
    phone_number: "",
    instagram_handle: "",
    business_name: "",
    pickup_location: "",
    what_happened: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div style={{ padding: "32px 40px", maxWidth: "600px" }}>
        <div
          style={{
            background: "var(--surface)",
            border: "1px solid var(--clear)",
            borderRadius: "10px",
            padding: "28px",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: "32px", marginBottom: "12px" }}>✓</div>
          <h2 style={{ fontSize: "18px", marginBottom: "8px" }}>Report submitted</h2>
          <p style={{ color: "var(--text-muted)", fontSize: "14px", marginBottom: "20px" }}>
            Thank you. This helps protect the next person from the same seller.
          </p>
          <button
            onClick={() => setSubmitted(false)}
            style={{
              background: "var(--amber)",
              color: "#0B0D10",
              border: "none",
              borderRadius: "8px",
              padding: "10px 20px",
              fontSize: "14px",
              fontWeight: 600,
            }}
          >
            Submit another report
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: "32px 40px", maxWidth: "640px" }}>
      <h1 style={{ fontSize: "26px", fontWeight: 500, marginBottom: "6px" }}>Report a Seller</h1>
      <p style={{ color: "var(--text-muted)", fontSize: "14px", marginBottom: "28px" }}>
        Had a bad experience? Your report helps the next buyer avoid the same seller.
      </p>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <Field label="M-Pesa till number">
          <input name="till_number" value={formData.till_number} onChange={handleChange} placeholder="e.g. 445566" />
        </Field>
        <Field label="Phone number">
          <input name="phone_number" value={formData.phone_number} onChange={handleChange} placeholder="07XX XXX XXX" />
        </Field>
        <Field label="Instagram handle">
          <input name="instagram_handle" value={formData.instagram_handle} onChange={handleChange} placeholder="@seller_handle" />
        </Field>
        <Field label="Business name">
          <input name="business_name" value={formData.business_name} onChange={handleChange} placeholder="How they identified themselves" />
        </Field>
        <Field label="Pickup location">
          <input name="pickup_location" value={formData.pickup_location} onChange={handleChange} placeholder="Where you were meant to meet" />
        </Field>
        <Field label="What happened">
          <textarea name="what_happened" value={formData.what_happened} onChange={handleChange} rows={4} placeholder="Describe what happened, as clearly as you can" />
        </Field>

        <button
          type="submit"
          style={{
            marginTop: "8px",
            background: "var(--amber)",
            color: "#0B0D10",
            border: "none",
            borderRadius: "8px",
            padding: "14px",
            fontSize: "15px",
            fontWeight: 600,
          }}
        >
          Submit Report
        </button>
      </form>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <span className="mono" style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
        {label}
      </span>
      {children}
    </label>
  );
}

export default ReportPage;