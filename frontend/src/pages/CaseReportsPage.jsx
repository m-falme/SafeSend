import { useState } from "react";

const CASES = [
  { id: 1, till: "445566", handle: "@budget_electronics_ke", business: "Budget Electronics Kenya", location: "Nairobi CBD", risk: "high", summary: "Buyer paid deposit via till 445566, seller stopped responding after payment confirmed, no delivery made." },
  { id: 2, till: "445566", handle: "@budget_electronics_ke", business: "Budget Electronics Kenya", location: "Nairobi CBD", risk: "high", summary: "Second buyer reports same till number 445566 used, seller pushed urgency, disappeared after payment." },
  { id: 3, till: "112233", handle: "@laptop_deals_nairobi", business: "Laptop Deals Nairobi", location: "Westlands, Sarit Centre", risk: "medium", summary: "Same phone number as report 1, different business name, asked for full payment before any viewing." },
  { id: 4, till: "998877", handle: "@phonecase_hub254", business: "PhoneCase Hub", location: "Nairobi CBD", risk: "high", summary: "Buyer paid deposit, delivery never arrived, seller blocked number after payment." },
  { id: 6, till: "223344", handle: "@sneaker_empire_nbo", business: "Sneaker Empire", location: "Ngara, Nairobi", risk: "clean", summary: "No complaints on file, buyer confirmed legitimate meet-up and inspection before payment." },
  { id: 11, till: "889900", handle: "@homedecor_kenya", business: "Home Decor Kenya", location: "Kilimani, Nairobi", risk: "clean", summary: "No prior complaints, verified physical shop location, buyer confirmed successful purchase." },
  { id: 13, till: "776655", handle: "@kitchenware_deals254", business: "Kitchenware Deals", location: "Ngong Road, Nairobi", risk: "clean", summary: "Clean record, several buyers confirmed smooth transactions, no deposit requested." },
  { id: 15, till: "990011", handle: "@baby_essentials_ke", business: "Baby Essentials Kenya", location: "Rongai, Kajiado", risk: "clean", summary: "No complaints, seller responsive and transparent, buyer rated transaction as trustworthy." },
];

const FILTERS = [
  { key: "all", label: "All cases" },
  { key: "high", label: "High risk" },
  { key: "medium", label: "Medium risk" },
  { key: "clean", label: "Clean record" },
];

const RISK_COLOR = {
  high: "var(--risk)",
  medium: "var(--amber)",
  clean: "var(--clear)",
};

const RISK_LABEL = {
  high: "High Risk",
  medium: "Medium Risk",
  clean: "Clean Record",
};

function CaseReportsPage() {
  const [activeFilter, setActiveFilter] = useState("all");

  const filteredCases =
    activeFilter === "all" ? CASES : CASES.filter((c) => c.risk === activeFilter);

  return (
    <div style={{ padding: "32px 40px" }}>
      <h1 style={{ fontSize: "26px", fontWeight: 500, marginBottom: "6px" }}>Case Reports</h1>
      <p style={{ color: "var(--text-muted)", fontSize: "14px", marginBottom: "24px" }}>
        Community-submitted evidence Gemma reasons over during every investigation.
      </p>

      <div style={{ display: "flex", gap: "8px", marginBottom: "28px", flexWrap: "wrap" }}>
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setActiveFilter(f.key)}
            style={{
              background: activeFilter === f.key ? "var(--amber)" : "var(--surface)",
              color: activeFilter === f.key ? "#0B0D10" : "var(--text)",
              border: "1px solid var(--border)",
              borderRadius: "999px",
              padding: "8px 16px",
              fontSize: "13px",
              fontWeight: 500,
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: "16px",
        }}
      >
        {filteredCases.map((c) => (
          <div
            key={c.id}
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: "10px",
              padding: "18px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
              <span
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  background: RISK_COLOR[c.risk],
                  display: "inline-block",
                }}
              />
              <span className="mono" style={{ fontSize: "11px", color: RISK_COLOR[c.risk] }}>
                {RISK_LABEL[c.risk]}
              </span>
            </div>

            <div style={{ fontWeight: 600, fontSize: "15px", marginBottom: "2px" }}>{c.business}</div>
            <div className="mono" style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: "10px" }}>
              {c.handle} · Till {c.till}
            </div>

            <p style={{ fontSize: "13px", color: "var(--text-muted)", lineHeight: 1.5, marginBottom: "10px" }}>
              {c.summary}
            </p>

            <div className="mono" style={{ fontSize: "11px", color: "var(--text-muted)" }}>
              📍 {c.location}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default CaseReportsPage;