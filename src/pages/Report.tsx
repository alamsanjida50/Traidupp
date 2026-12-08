import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getReportEntry, type ReportEntry } from "./reportContent";

type StoredResult = {
  role: string;
  subRole: string;
  seniority: string;
  score: number;
  oxfordScore?: number;
  path?: "fortify" | "adapt" | "transform";
  typedWord?: string;
  dimensions: {
    exposure: number;
    fluency: number;
    security: number;
    learning: number;
    taskMap: number;
  };
};

const MUTED = "var(--muted-color)";
const WARM = "var(--warm-border)";
const BORDER = "var(--warm-border)";
const TRACK = "var(--warm-mid)";

const sectionLabel: React.CSSProperties = {
  fontSize: 10,
  letterSpacing: "0.1em",
  textTransform: "uppercase",
  color: MUTED,
  marginBottom: 10,
  display: "block",
  fontWeight: 500,
};

const ROLE_PEERS: Record<string, number> = {
  Finance: 45, Legal: 39, Marketing: 47, HR: 41, Operations: 43, Consulting: 48,
};

function pathKey(p?: string): "f" | "a" | "t" {
  if (p === "fortify") return "f";
  if (p === "transform") return "t";
  return "a";
}
function pathLabelOf(p?: string) {
  if (p === "fortify") return "Fortify path";
  if (p === "transform") return "Transform path";
  return "Adapt path";
}

// Bold any numeric token within a string
function boldNumbers(str: string) {
  const parts = str.split(/(\d[\d,.%]*)/g);
  return parts.map((p, i) =>
    /^\d/.test(p) ? <strong key={i} style={{ fontWeight: 700 }}>{p}</strong> : <span key={i}>{p}</span>,
  );
}

export default function Report() {
  const navigate = useNavigate();
  const [result, setResult] = useState<StoredResult | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("fluency_result");
      if (!raw) return navigate("/assess", { replace: true });
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.role || !parsed.subRole || !parsed.dimensions) {
        return navigate("/assess", { replace: true });
      }
      setResult(parsed);
    } catch {
      navigate("/assess", { replace: true });
    }
  }, [navigate]);

  const today = useMemo(
    () => new Date().toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }),
    [],
  );

  if (!result) return null;

  const rd: ReportEntry | null = getReportEntry(result.role, result.subRole);
  if (!rd) {
    return (
      <div style={{ maxWidth: 620, margin: "0 auto", padding: "40px 18px", fontFamily: "var(--font-body)" }}>
        <p style={{ fontSize: 14, color: MUTED }}>No report content found for {result.subRole}.</p>
        <button
          onClick={() => navigate("/assess")}
          style={{
            marginTop: 16, padding: "10px 16px", background: "var(--ink)", color: "var(--cream)",
            border: "none", borderRadius: 999, fontSize: 12, cursor: "pointer",
          }}
        >Retake assessment</button>
      </div>
    );
  }

  const pk = pathKey(result.path);
  const pLabel = pathLabelOf(result.path);
  const verdict = result.score >= 65 ? "You're well placed." : result.score >= 45 ? "A mixed picture." : "Worth acting on.";
  const peer = ROLE_PEERS[result.role] ?? 42;

  const aiNames = rd.aiTasks.map((t) => t.name).join(", ");
  const humanNames = rd.humanTasks.map((t) => t.name).join(", ");
  const totalHrs = rd.aiTasks.reduce((s, t) => s + t.hrs, 0);
  const maxHrs = Math.max(...rd.aiTasks.map((t) => t.hrs));
  const drainLc = (result.typedWord || "").toLowerCase().trim();

  const steps = rd.action[pk];

  const dims = [
    { label: "Exposure", v: result.dimensions.exposure, max: 20 },
    { label: "AI fluency", v: result.dimensions.fluency, max: 22 },
    { label: "Data security", v: result.dimensions.security, max: 15 },
    { label: "How you learn", v: result.dimensions.learning, max: 22 },
    { label: "Task awareness", v: result.dimensions.taskMap, max: 16 },
  ];

  const pillStyle = (v: number, max: number): React.CSSProperties => {
    const pct = v / max;
    let bg = "#FFF2F2", color = "#A32D2D";
    if (pct >= 0.7) { bg = "#F5FDE3"; color = "var(--lime-dark)"; }
    else if (pct >= 0.4) { bg = "#FFFBEB"; color = "#854F0B"; }
    return {
      background: bg, color, padding: "7px 12px", borderRadius: 100,
      fontSize: 11, fontWeight: 500, display: "flex", alignItems: "center", gap: 5,
    };
  };

  return (
    <div
      style={{
        maxWidth: 620, margin: "0 auto", padding: "20px 18px 40px",
        background: "var(--cream)", fontFamily: "var(--font-body)", color: "var(--ink)",
      }}
    >
      {/* TOP BAR */}
      <div
        className="report-topbar"
        style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          marginBottom: 18,
        }}
      >
        <button
          onClick={() => navigate("/")}
          aria-label="Back to home"
          style={{
            background: "none", border: "none", padding: 0, cursor: "pointer",
            fontFamily: "var(--font-display)", fontSize: 21, color: "var(--ink)",
            letterSpacing: "-0.02em",
          }}
        >
          Traidupp
        </button>
        <button
          onClick={() => window.print()}
          style={{
            padding: "8px 16px", borderRadius: 100,
            background: "var(--ink)", color: "var(--cream)", border: "none",
            fontSize: 12, fontWeight: 500, cursor: "pointer",
          }}
        >
          Print or save as PDF
        </button>
      </div>

      {/* 1. HEADER */}
      <header style={{
        display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16,
        borderBottom: `1px solid ${WARM}`, paddingBottom: 14, marginBottom: 20,
      }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.1em", color: MUTED, fontWeight: 500 }}>
            Traidupp · AI Readiness Report
          </div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 20, letterSpacing: "-0.02em", lineHeight: 1.15, marginTop: 4 }}>
            {result.subRole} · {result.seniority}
          </div>
          <div style={{ fontSize: 12, color: MUTED, marginTop: 4 }}>
            {result.role} · {today} · {pLabel}
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 44, letterSpacing: "-0.04em", lineHeight: 1 }}>
            {result.score}
          </div>
          <div style={{ fontSize: 11, color: "var(--lime-dark)", fontWeight: 500, marginTop: 2 }}>{verdict}</div>
          <div style={{ fontSize: 10, color: MUTED, marginTop: 4 }}>
            Global avg 42 · {result.role} avg {peer} · You: {result.score}
          </div>
        </div>
      </header>

      {/* 2. THE SPLIT */}
      <section style={{ marginBottom: 28 }}>
        <span style={sectionLabel}>Your {result.subRole} week — the actual breakdown</span>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7, marginBottom: 10 }}>
          <div style={{ background: "var(--lime)", borderRadius: 12, padding: "14px 15px" }}>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 42, lineHeight: 1, color: "#1a2900" }}>
              {rd.aiPct}%
            </div>
            <div style={{ fontSize: 12, fontWeight: 500, color: "#1a2900", marginTop: 4 }}>
              AI can do this now
            </div>
            <div style={{ fontSize: 10, color: "rgba(26,24,20,0.6)", marginTop: 8, lineHeight: 1.5 }}>
              {aiNames}
            </div>
          </div>
          <div style={{ background: "var(--ink)", color: "var(--cream)", borderRadius: 12, padding: "14px 15px" }}>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 42, lineHeight: 1 }}>
              {100 - rd.aiPct}%
            </div>
            <div style={{ fontSize: 12, fontWeight: 500, marginTop: 4 }}>Always yours</div>
            <div style={{ fontSize: 10, color: "rgba(247,244,238,0.6)", marginTop: 8, lineHeight: 1.5 }}>
              {humanNames}
            </div>
          </div>
        </div>
        <div style={{
          background: "#FFF8E6", border: "1px solid #E8C43A", borderRadius: 10,
          padding: "10px 13px", fontSize: 12, color: "#5C4400", marginTop: 8, lineHeight: 1.5,
        }}>
          {boldNumbers(rd.stat)}
        </div>
      </section>

      {/* 3. WHAT AI HANDLES */}
      <section style={{ marginBottom: 28 }}>
        <span style={sectionLabel}>What AI can do in your role — right now</span>
        {rd.aiTasks.map((t) => {
          const isDrain = !!drainLc && t.keywords.some((k) => {
            const kl = k.toLowerCase();
            return kl.includes(drainLc) || drainLc.includes(kl);
          });
          return (
            <div key={t.name} style={{
              display: "flex", alignItems: "flex-start", gap: 8,
              padding: "9px 11px", background: "#fff",
              border: `1px solid ${BORDER}`, borderLeft: "2.5px solid var(--lime-dark)",
              borderRadius: 9, marginBottom: 4,
            }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 500, color: "var(--ink)" }}>{t.name}</div>
                {isDrain && (
                  <span style={{ display: "block", fontSize: 10, color: "var(--lime-dark)", fontWeight: 500, marginTop: 2 }}>
                    ★ This is what you said takes up the most time
                  </span>
                )}
                <div style={{ fontSize: 11, color: MUTED, lineHeight: 1.45, marginTop: 3 }}>
                  <strong style={{ fontWeight: 500, color: "var(--ink)" }}>{t.tool}</strong> · {t.how}
                </div>
              </div>
              <div style={{
                background: "var(--lime)", color: "var(--lime-dark)",
                fontSize: 10, fontWeight: 500, padding: "3px 8px", borderRadius: 100,
                whiteSpace: "nowrap", flexShrink: 0, alignSelf: "flex-start",
              }}>
                {t.hrs} hrs/yr
              </div>
            </div>
          );
        })}
      </section>

      {/* 4. HOURS RECLAIMABLE */}
      <section style={{ marginBottom: 28 }}>
        <span style={sectionLabel}>Time you get back this year</span>
        {rd.aiTasks.map((t) => (
          <div key={t.name} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 7 }}>
            <div style={{ fontSize: 11, color: "var(--ink)", width: 160, flexShrink: 0 }}>{t.name}</div>
            <div style={{ flex: 1, height: 6, background: TRACK, borderRadius: 100, overflow: "hidden" }}>
              <div style={{ background: "var(--lime)", height: "100%", width: `${(t.hrs / maxHrs) * 100}%` }} />
            </div>
            <div style={{ fontSize: 11, fontWeight: 500, color: "var(--ink)", width: 55, textAlign: "right" }}>
              {t.hrs}hrs
            </div>
          </div>
        ))}
        <div style={{
          background: "#F5FDE3", border: "1px solid #B6E27C", borderRadius: 10,
          padding: "10px 13px", fontSize: 12, color: "var(--lime-dark)", marginTop: 8, lineHeight: 1.5,
        }}>
          <strong style={{ fontWeight: 700 }}>Around {totalHrs} hours a year.</strong> That's {Math.round(totalHrs/40)} working weeks. {rd.hoursNote}
        </div>
      </section>

      {/* 5. WHAT STAYS YOURS */}
      <section style={{ marginBottom: 28 }}>
        <span style={sectionLabel}>What stays yours — permanently</span>
        {rd.humanTasks.map((h) => (
          <div key={h.name} style={{
            background: "#fff", border: `1px solid ${BORDER}`,
            borderLeft: "2.5px solid var(--ink)", borderRadius: 9,
            padding: "9px 11px", marginBottom: 4,
          }}>
            <div style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: "0.06em", color: MUTED, marginBottom: 2 }}>
              {h.dim}
            </div>
            <div style={{ fontSize: 12, fontWeight: 500, color: "var(--ink)", marginBottom: 2 }}>{h.name}</div>
            <div style={{ fontSize: 11, color: MUTED, lineHeight: 1.4 }}>{h.why}</div>
          </div>
        ))}
      </section>

      {/* 6. TOOLS */}
      <section style={{ marginBottom: 28 }}>
        <span style={sectionLabel}>Tools to try this month</span>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
          {rd.tools.map((tl) => (
            <div key={tl.name} style={{
              background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 9, padding: "9px 10px",
            }}>
              <div style={{ fontSize: 9, textTransform: "uppercase", letterSpacing: "0.06em", color: MUTED, marginBottom: 3 }}>
                {tl.for}
              </div>
              <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 2 }}>{tl.name}</div>
              <div style={{ fontSize: 10, color: MUTED, lineHeight: 1.35 }}>{tl.how}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. DO THIS — IN ORDER */}
      <section style={{ marginBottom: 28 }}>
        <span style={sectionLabel}>Do this first</span>
        <div style={{ background: "var(--ink)", borderRadius: 13, padding: "15px 17px", color: "var(--cream)" }}>
          <div style={{
            fontSize: 9, textTransform: "uppercase", letterSpacing: "0.09em",
            color: "rgba(247,244,238,0.4)", marginBottom: 10,
          }}>
            This week · {result.subRole}
          </div>
          {steps.map((s, i) => (
            <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 9 }}>
              <div style={{
                fontFamily: "var(--font-display)", fontSize: 15, color: "var(--lime)",
                flexShrink: 0, lineHeight: 1.2,
              }}>
                {i + 1}
              </div>
              <div style={{ fontSize: 12, color: "rgba(247,244,238,0.85)", lineHeight: 1.55 }}>
                <strong style={{ fontWeight: 700, color: "var(--cream)" }}>{s.when}:</strong> {s.text}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. YOUR GAP */}
      {result.dimensions.security < 12 && (
        <section style={{ marginBottom: 28 }}>
          <span style={sectionLabel}>One thing to fix</span>
          <div style={{
            background: "#FFF2F2", border: "1px solid #FFCDD2", borderRadius: 10,
            padding: "10px 13px", fontSize: 12, color: "#7A1515", lineHeight: 1.5,
          }}>
            <div>
              <strong style={{ fontWeight: 700 }}>Data security: {result.dimensions.security}/15.</strong>{" "}
              {rd.securityRisk}
            </div>
            <div style={{ marginTop: 8 }}>
              <strong style={{ fontWeight: 700 }}>Fix:</strong> {rd.securityFix}
            </div>
          </div>
        </section>
      )}

      {/* 9. SCORE BREAKDOWN */}
      <section style={{ marginBottom: 28 }}>
        <span style={sectionLabel}>Your score breakdown</span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {dims.map((d) => (
            <div key={d.label} style={pillStyle(d.v, d.max)}>
              <span style={{ fontFamily: "var(--font-display)", fontSize: 14, lineHeight: 1 }}>{d.v}</span>
              <span>{d.label} /{d.max}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 10. FOOTER */}
      <footer style={{
        borderTop: `1px solid ${WARM}`, paddingTop: 12, marginTop: 20,
        display: "flex", justifyContent: "space-between", alignItems: "center",
        fontSize: 10, color: MUTED, gap: 12, flexWrap: "wrap",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <span style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--lime)" }} />
          <span style={{ fontFamily: "var(--font-display)", fontSize: 13, color: "var(--ink)" }}>Traidupp</span>
        </div>
        <div style={{ textAlign: "center", flex: 1, minWidth: 0 }}>
          {result.subRole} · {result.seniority} · {today}
        </div>
        <div>traidupp.com</div>
      </footer>

      <button
        onClick={() => window.print()}
        style={{
          width: "100%", marginTop: 10, padding: 11, borderRadius: 100,
          background: "var(--ink)", color: "var(--cream)", border: "none",
          fontSize: 13, fontWeight: 500, cursor: "pointer",
        }}
      >
        Print or save as PDF
      </button>
    </div>
  );
}
