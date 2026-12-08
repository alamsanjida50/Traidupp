import { Check } from "lucide-react";

const AssessmentConfirmation = ({ email }: { email: string }) => (
  <div className="px-7 pt-12 pb-12">
    <h1
      style={{
        fontFamily: "var(--font-display)",
        fontSize: 28,
        letterSpacing: "-0.03em",
        color: "var(--ink)",
        marginBottom: 8,
        display: "flex",
        alignItems: "center",
        gap: 10,
      }}
    >
      <Check size={28} aria-hidden="true" /> Request received.
    </h1>
    <p style={{ fontSize: 15, fontWeight: 300, color: "var(--muted-color)", lineHeight: 1.65, maxWidth: 480, marginBottom: 20 }}>
      We'll send your personalised AI gap report to{" "}
      <span style={{ color: "var(--ink)", fontWeight: 500 }}>{email || "your inbox"}</span> within 48 hours.
      No tools to buy. No follow-up call unless you ask for one.
    </p>
    <span
      className="inline-flex items-center gap-1.5"
      style={{
        background: "var(--lime)",
        color: "#1a2900",
        fontSize: 12,
        fontWeight: 500,
        padding: "6px 14px",
        borderRadius: 100,
      }}
    >
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#1a2900" }} />
      Check your inbox in 48h
    </span>
  </div>
);

export default AssessmentConfirmation;
