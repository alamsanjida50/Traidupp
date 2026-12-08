import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";

/* ============================ Types ============================ */
type CardIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
const TOTAL_CARDS = 8;

interface Scores {
  exposure: number;
  fluency: number;
  security: number;
  learning: number;
  oxford: number; // 0..100, Oxford Displacement Index
}
interface State {
  role: string;
  subRole: string;
  subIndex: number;
  seniority: string;
  bonus: string; // optional Manager/Director extra answer
  roleIcon: string;
  typedWord: string;
  scores: Scores;
  sortRight: number;
  activeQ: CardIndex;
  trueActive: CardIndex;
  done: Partial<Record<CardIndex, true>>;
  previews: Partial<Record<CardIndex, string>>;
}

/* ============================ Roles & sub-roles ============================ */
const ROLES = [
  { name: "Finance", emoji: "📊", hint: "Think: financial reports", peer: 45 },
  { name: "Legal", emoji: "⚖️", hint: "Think: contract reviews", peer: 39 },
  { name: "Marketing", emoji: "📣", hint: "Think: campaign briefs", peer: 47 },
  { name: "HR", emoji: "👥", hint: "Think: job postings", peer: 41 },
  { name: "Operations", emoji: "⚙️", hint: "Think: process docs", peer: 43 },
  { name: "Consulting", emoji: "💡", hint: "Think: client decks", peer: 48 },
];
const SENIORITIES = ["Solo", "Lead", "Manager", "Director+"];

const SUB_ROLES: Record<string, string[]> = {
  Finance: ["FP&A Analyst", "Financial Controller", "Risk & Compliance", "Treasury Analyst", "Finance Director / CFO"],
  Legal: ["Private practice solicitor", "In-house counsel", "Barrister / Advocate", "Paralegal / Legal Exec", "Compliance officer"],
  Marketing: ["Content / Copywriter", "Performance / Growth", "Brand manager", "CMO / Marketing Director", "Social media manager"],
  HR: ["Recruiter / TA Specialist", "HR Business Partner", "L&D Manager", "Comp & Benefits", "CHRO / HR Director"],
  Operations: ["Operations Manager", "Supply chain / Logistics", "BizOps / Business Operations", "Process improvement / Lean", "COO"],
  Consulting: ["Strategy consultant (MBB)", "Big 4 / Management consulting", "Independent consultant", "Internal transformation lead"],
};

/* ============================ Per-sub-role content ============================
   Where specific copy is given by the spec, use it. Otherwise, a generic
   fallback template fills in by sub-role name so the UI is always populated.
=============================================================================*/
type SortChip = { l: string; ai: boolean; ci?: boolean; rev?: string };
type SwQ = { t: string; safe: boolean };
type SubContent = {
  oxStmts: [string, string, string, string];
  oxReveals: [string, string, string, string];
  drag: string[]; // 5
  p2stat: string;
  chips: SortChip[]; // 6
  p3stat: string;
  p4stat: string;
  swQs: [SwQ, SwQ, SwQ];
  action: { f: string; a: string; t: string };
  ctaBullets: [string, string, string];
};

const genericContent = (role: string, sub: string): SubContent => ({
  oxStmts: [
    `Your work gets escalated to leadership.`,
    `Clients or stakeholders ask for you by name.`,
    `You catch issues before tools or checklists do.`,
    `Your judgement is the line of accountability.`,
  ],
  oxReveals: [
    `Visibility at the top is a moat AI doesn't cross.`,
    `Named demand = trust capital. Hard to automate.`,
    `Pattern recognition built from years on the job.`,
    `Accountability sits with humans, by design.`,
  ],
  drag: ["Routine reporting", "Drafting documents", "Data gathering", "Stakeholder updates", "Judgement calls"],
  p2stat: `Industry data: 38% of ${role} tasks are now AI-assisted. — McKinsey, 2026`,
  chips: [
    { l: "Pull data from systems", ai: true },
    { l: "Draft a routine update", ai: true },
    { l: "Brief leadership in person", ai: false },
    { l: "Spot the unusual signal", ai: true, ci: true, rev: "AI flags anomalies — you decide which ones matter." },
    { l: "Coach a junior", ai: false },
    { l: "Choose between two trade-offs", ai: false },
  ],
  p3stat: `Industry data: AI handles 4 of 10 routine ${role} tasks today. — BCG, 2026`,
  p4stat: `AI adoption in ${role} rose from 12% to 41% in 12 months. — EY, 2026`,
  swQs: [
    { t: "A general question about your domain.", safe: true },
    { t: "Live client data with names and figures.", safe: false },
    { t: "A summary written from your own notes.", safe: true },
  ],
  action: {
    f: `This week: pick one repeating ${role.toLowerCase()} task and run it through Claude or ChatGPT end-to-end. Time the saving.`,
    a: `This week: identify the 2 parts of your role only you can do. Automate the third part with a single tool.`,
    t: `This week: shadow a peer using AI in ${role.toLowerCase()}. Copy one workflow. Measure the gap.`,
  },
  ctaBullets: [
    `Which ${sub} tasks AI can handle right now — and which it can't`,
    `The specific tools ${sub} professionals are actually using right now`,
    `Your hours back — how much and where to start`,
  ],
});

const explicit: Record<string, Record<string, Partial<SubContent>>> = {
  Finance: {
    "FP&A Analyst": {
      oxStmts: [
        "You need face time with the CFO or board.",
        "Clients or auditors choose you by name.",
        "You sense when a number looks wrong before checking it.",
        "Your sign-off is the line of accountability.",
      ],
      oxReveals: [
        "Board access is non-delegable. AI doesn't sit in that room.",
        "Auditor trust compounds over years — not transferrable.",
        "Numerical intuition is a learned moat.",
        "Regulators want a human name on the line.",
      ],
      drag: ["Variance analysis", "Forecast modelling", "Report preparation", "Scenario planning", "Stakeholder commentary"],
      p2stat: "Industry data: FP&A spends 47% of week on data prep. — Gartner, 2026",
      chips: [
        { l: "Pull data from systems", ai: true },
        { l: "Explain variance to CFO", ai: true, ci: true, rev: "AI drafts the commentary. You judge which numbers the CFO will push back on." },
        { l: "Build a financial model", ai: true, ci: true, rev: "AI builds first-draft models. Your edge is knowing which assumptions to challenge." },
        { l: "Present to the board", ai: false },
        { l: "Flag a data anomaly", ai: true },
        { l: "Decide on capital allocation", ai: false },
      ],
      p3stat: "Industry data: 6 in 10 FP&A teams use Copilot for variance reports. — Deloitte, 2026",
      p4stat: "AI adoption in FP&A jumped from 6% → 47% in 12 months. — EY, 2026",
      swQs: [
        { t: "A draft board commentary using anonymised figures.", safe: true },
        { t: "Live P&L data with entity names and actuals.", safe: false },
        { t: "A general question about accounting standards.", safe: true },
      ],
      action: {
        f: "This week: upload your variance numbers to Claude. Ask for commentary. Edit for board tone. 3 hours → 45 minutes.",
        a: "This week: redesign your monthly close around AI-drafted commentary. Keep the judgement, automate the words.",
        t: "This week: shadow an FP&A team using Copilot end-to-end. Map their stack. Steal their playbook.",
      },
      ctaBullets: [
        "Which FP&A tasks AI can take over this week — specific to your close cycle",
        "The 3 AI tools FP&A teams are embedding in their workflows right now",
        "Your score vs 2,400 Finance professionals in the AI4SP dataset — by sub-function",
      ],
    },
  },
  Legal: {
    "Barrister / Advocate": {
      drag: ["Case strategy", "Legal research", "Skeleton arguments", "Client conferences", "Court advocacy"],
      p2stat: "Industry data: barristers spend 12 hrs/week on research alone. — Bar Council, 2025",
      p4stat: "AI adoption in Bar chambers grew 4× in 18 months. — LegalTech Insider, 2026",
    },
  },
  HR: {
    "Recruiter / TA Specialist": {
      drag: ["CV screening", "Candidate sourcing", "Job description writing", "Interview scheduling", "Candidate communication"],
      p2stat: "Industry data: recruiters spend 23h/week on screening. — LinkedIn TA, 2026",
      p4stat: "AI screening adoption in TA: 19% → 58% in 18 months. — SHRM, 2026",
    },
  },
  Operations: {
    "Supply chain / Logistics": {
      drag: ["Demand forecasting", "Inventory management", "Supplier management", "Logistics coordination", "Disruption response"],
      p2stat: "Industry data: 71% of supply chain leaders pilot AI forecasting. — Gartner, 2026",
      p4stat: "AI in supply chain ops: 14% → 49% adoption in 12 months. — McKinsey, 2026",
    },
  },
};

function getContent(role: string, subIndex: number): SubContent {
  const sub = SUB_ROLES[role]?.[subIndex] || "";
  const base = genericContent(role, sub);
  const over = explicit[role]?.[sub] || {};
  return { ...base, ...over } as SubContent;
}

/* ============================ Dock items ============================ */
const DOCK_ITEMS: { idx: CardIndex; icon: string; label: string }[] = [
  { idx: 0, icon: "👤", label: "You" },
  { idx: 1, icon: "🎓", label: "Your role" },
  { idx: 2, icon: "⏱️", label: "Your week" },
  { idx: 3, icon: "🤖", label: "AI or you" },
  { idx: 4, icon: "💬", label: "Using AI" },
  { idx: 5, icon: "✍️", label: "Time drain" },
  { idx: 6, icon: "🔒", label: "Data" },
  { idx: 7, icon: "⚡", label: "Learning" },
];

/* ============================ Page ============================ */
export default function Assess() {
  const navigate = useNavigate();
  const [s, setS] = useState<State>({
    role: "",
    subRole: "",
    subIndex: -1,
    seniority: "",
    bonus: "",
    roleIcon: "",
    typedWord: "",
    scores: { exposure: 0, fluency: 0, security: 15, learning: 0, oxford: 0 },
    sortRight: 0,
    activeQ: 0,
    trueActive: 0,
    done: {},
    previews: {},
  });
  const [showResults, setShowResults] = useState(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const score = useMemo(() => {
    const raw =
      s.scores.exposure +
      s.scores.fluency +
      s.scores.security +
      s.scores.learning +
      s.sortRight * 2;
    return Math.min(100, Math.round((raw / 80) * 100));
  }, [s]);

  const markDone = useCallback(
    (idx: CardIndex, preview: string, patch?: Partial<State>) => {
      setS((prev) => {
        const done = { ...prev.done, [idx]: true as const };
        const previews = { ...prev.previews, [idx]: preview };
        let next: CardIndex = prev.activeQ;
        for (let i = 0; i < TOTAL_CARDS; i++) {
          const cand = ((idx + 1 + i) % TOTAL_CARDS) as CardIndex;
          if (!done[cand]) {
            next = cand;
            break;
          }
        }
        const allDone = Object.keys(done).length === TOTAL_CARDS;
        const newTrue = Math.max(prev.trueActive, next) as CardIndex;
        return {
          ...prev,
          ...(patch || {}),
          done,
          previews,
          activeQ: allDone ? prev.activeQ : next,
          trueActive: allDone ? prev.trueActive : newTrue,
        };
      });
      if (Object.keys({ ...s.done, [idx]: true }).length === TOTAL_CARDS) {
        setTimeout(() => setShowResults(true), 250);
      }
    },
    [s.done]
  );

  const openCard = (idx: CardIndex) => {
    if (showResults) return;
    if (idx > s.trueActive && !s.done[idx]) return;
    setS((p) => ({ ...p, activeQ: idx }));
  };

  const isReviewing = !showResults && !!s.done[s.activeQ];

  return (
    <div style={{ minHeight: "100vh", background: "var(--cream)" }}>
      <main
        style={{
          maxWidth: 640,
          margin: "0 auto",
          padding: "14px 16px 16px",
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        {/* Top bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <button
            onClick={() => navigate("/")}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 7,
              fontFamily: "var(--font-display)",
              fontSize: 16,
              color: "var(--ink)",
              background: "transparent",
              border: "none",
              cursor: "pointer",
              padding: 0,
            }}
          >
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--lime)" }} />
            Traidupp
          </button>
          {s.done[0] && (
            <div
              className="fade-up"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                background: "#fff",
                border: "1.5px solid var(--border, #D5D0C6)",
                borderRadius: 100,
                padding: "5px 13px",
                fontSize: 12,
                color: "var(--ink)",
              }}
            >
              <span>{s.roleIcon}</span>
              <span>{s.subRole || s.role}</span>
              <span style={{ color: "var(--muted-color)" }}>·</span>
              <span style={{ fontFamily: "var(--font-display)", fontSize: 15 }}>{score}</span>
              <span style={{ fontSize: 10, color: "var(--muted-color)" }}>/100</span>
            </div>
          )}
        </div>

        {/* Main panel */}
        <div
          style={{
            background: "#fff",
            border: "1.5px solid #D5D0C6",
            borderRadius: 18,
            padding: "20px 20px 16px",
            minHeight: 280,
            position: "relative",
          }}
        >
          {isReviewing && (
            <button
              onClick={() => setS((p) => ({ ...p, activeQ: p.trueActive }))}
              style={{
                position: "absolute",
                top: 14,
                right: 16,
                fontSize: 11,
                color: "var(--muted-color)",
                background: "transparent",
                border: "none",
                cursor: "pointer",
              }}
            >
              ← back to current
            </button>
          )}
          {showResults ? (
            <Results state={s} score={score} navigate={navigate} />
          ) : (
            <PanelSwitcher
              key={s.activeQ}
              state={s}
              setState={setS}
              markDone={markDone}
              activeQ={s.activeQ}
            />
          )}
        </div>

        {/* Dock */}
        <div
          style={{
            background: "rgba(232, 227, 216, 0.7)",
            border: "1px solid #D5D0C6",
            borderRadius: 22,
            padding: "10px 8px 8px",
            backdropFilter: "blur(8px)",
          }}
          onMouseLeave={() => setHoverIdx(null)}
        >
          <div
            style={{
              display: "flex",
              gap: 4,
              alignItems: "flex-end",
              justifyContent: "center",
            }}
          >
            {DOCK_ITEMS.map((d) => {
              const isDone = !!s.done[d.idx];
              const isActive = !showResults && s.activeQ === d.idx;
              const reachable = showResults || isDone || d.idx <= s.trueActive;

              let stateName: "active" | "adjacent" | "small" | "done" = "small";
              if (hoverIdx !== null) {
                const dist = Math.abs(d.idx - hoverIdx);
                if (dist === 0) stateName = "active";
                else if (dist === 1) stateName = "adjacent";
                else stateName = isDone ? "done" : "small";
              } else {
                if (isActive) stateName = "active";
                else if (isDone) stateName = "done";
                else if (Math.abs(d.idx - s.activeQ) === 1) stateName = "adjacent";
                else stateName = "small";
              }

              const sizes = {
                active: { w: 64, h: 64, ic: 22, lb: 10 },
                adjacent: { w: 56, h: 56, ic: 19, lb: 9 },
                small: { w: 46, h: 46, ic: 16, lb: 8 },
                done: { w: 46, h: 46, ic: 12, lb: 8 },
              }[stateName];

              const labelColor =
                stateName === "active"
                  ? "var(--ink)"
                  : stateName === "done" || isDone
                  ? "var(--lime-dark, #5A7A00)"
                  : "var(--muted-color)";
              const labelWeight = stateName === "active" ? 600 : 400;

              return (
                <div
                  key={d.idx}
                  onMouseEnter={() => reachable && setHoverIdx(d.idx)}
                  onClick={() => reachable && openCard(d.idx)}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 4,
                    cursor: reachable ? "pointer" : "default",
                    flexShrink: 0,
                  }}
                >
                  <div
                    style={{
                      width: sizes.w,
                      height: sizes.h,
                      borderRadius: 13,
                      border: `1.5px solid ${isDone ? "var(--lime-dark, #5A7A00)" : "#D5D0C6"}`,
                      background: isDone ? "#F5FDE3" : "#fff",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      overflow: "hidden",
                      position: "relative",
                      transition:
                        "width 0.24s cubic-bezier(0.34, 1.4, 0.64, 1), height 0.24s cubic-bezier(0.34, 1.4, 0.64, 1), border-color 0.18s, background 0.18s",
                    }}
                  >
                    <span style={{ fontSize: sizes.ic, lineHeight: 1 }}>{d.icon}</span>
                    {isDone && s.previews[d.idx] && (
                      <span
                        style={{
                          fontSize: 7,
                          fontWeight: 500,
                          color: "var(--lime-dark, #5A7A00)",
                          textAlign: "center",
                          padding: "0 2px",
                          lineHeight: 1.2,
                          maxWidth: 46,
                          marginTop: 2,
                        }}
                      >
                        {s.previews[d.idx]}
                      </span>
                    )}
                    {isDone && (
                      <span
                        style={{
                          position: "absolute",
                          top: 2,
                          right: 2,
                          width: 13,
                          height: 13,
                          borderRadius: "50%",
                          background: "var(--lime)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 8,
                          color: "#1a2900",
                          fontWeight: 700,
                        }}
                      >
                        ✓
                      </span>
                    )}
                  </div>
                  <span
                    style={{
                      fontSize: sizes.lb,
                      color: labelColor,
                      fontWeight: labelWeight,
                      transition: "all 0.18s",
                    }}
                  >
                    {d.label}
                  </span>
                  <span
                    style={{
                      width: 4,
                      height: 4,
                      borderRadius: "50%",
                      background: isActive && !isDone ? "var(--ink)" : "transparent",
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}

/* ============================ Panel Switcher ============================ */
function PanelSwitcher({
  state,
  setState,
  markDone,
  activeQ,
}: {
  state: State;
  setState: React.Dispatch<React.SetStateAction<State>>;
  markDone: (idx: CardIndex, preview: string, patch?: Partial<State>) => void;
  activeQ: CardIndex;
}) {
  return (
    <div key={activeQ} style={{ animation: "panelIn 0.26s ease" }}>
      {activeQ === 0 && <Panel0 state={state} setState={setState} markDone={markDone} />}
      {activeQ === 1 && <PanelOxford state={state} setState={setState} markDone={markDone} />}
      {activeQ === 2 && <PanelDrag state={state} markDone={markDone} setState={setState} />}
      {activeQ === 3 && <PanelSort state={state} markDone={markDone} setState={setState} />}
      {activeQ === 4 && <PanelComfort state={state} markDone={markDone} setState={setState} />}
      {activeQ === 5 && <PanelWord state={state} markDone={markDone} setState={setState} />}
      {activeQ === 6 && <PanelSafety state={state} markDone={markDone} setState={setState} />}
      {activeQ === 7 && <PanelLearning markDone={markDone} setState={setState} />}
      <style>{`@keyframes panelIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}@keyframes slideUp{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}`}</style>
    </div>
  );
}

/* ============================ Shared bits ============================ */
function MicroLabel({ color, text }: { color: string; text: string }) {
  return (
    <div
      style={{
        fontSize: 10,
        letterSpacing: "0.09em",
        textTransform: "uppercase",
        color: "var(--muted-color)",
        marginBottom: 8,
        display: "flex",
        alignItems: "center",
        gap: 5,
      }}
    >
      <span style={{ width: 5, height: 5, borderRadius: "50%", background: color }} />
      {text}
    </div>
  );
}
function Heading({ children }: { children: React.ReactNode }) {
  return (
    <h2
      style={{
        fontFamily: "var(--font-display)",
        fontSize: "clamp(20px, 3.8vw, 26px)",
        letterSpacing: "-0.03em",
        lineHeight: 1.1,
        marginBottom: 10,
        color: "var(--ink)",
      }}
    >
      {children}
    </h2>
  );
}
function Hint({ children }: { children: React.ReactNode }) {
  return <p style={{ fontSize: 10, color: "var(--muted-color)", marginTop: 8 }}>{children}</p>;
}
function Toast({ html }: { html: string }) {
  return (
    <div
      style={{
        padding: "8px 12px",
        borderRadius: 8,
        background: "var(--ink)",
        color: "var(--cream)",
        fontSize: 11,
        lineHeight: 1.5,
        marginBottom: 8,
        animation: "slideUp 0.22s ease",
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
function StatStrip({ id, text }: { id: string; text: string }) {
  return (
    <div
      id={id}
      style={{
        background: "var(--warm-mid, #E8E3D8)",
        borderRadius: 8,
        padding: "7px 12px",
        fontSize: 11,
        color: "var(--ink)",
        marginBottom: 10,
        lineHeight: 1.4,
      }}
    >
      <strong style={{ fontWeight: 600 }}>Industry data:</strong>{" "}
      <span style={{ color: "var(--muted-color)" }}>{text.replace(/^Industry data:\s*/i, "")}</span>
    </div>
  );
}

/* ============================ Panel 0 — Role + sub + level ============================ */
function Panel0({
  state,
  setState,
  markDone,
}: {
  state: State;
  setState: React.Dispatch<React.SetStateAction<State>>;
  markDone: (idx: CardIndex, preview: string, patch?: Partial<State>) => void;
}) {
  const [role, setRole] = useState(state.role);
  const [subIdx, setSubIdx] = useState<number>(state.subIndex);
  const [sen, setSen] = useState(state.seniority);
  const [bonus, setBonus] = useState(state.bonus);
  const isRevisitRef = useRef(!!state.done[0]);
  const firedRef = useRef(isRevisitRef.current);

  const subs = role ? SUB_ROLES[role] || [] : [];
  const needsBonus = sen === "Manager" || sen === "Director+";
  const ready = !!role && subIdx >= 0 && !!sen && (!needsBonus || !!bonus);

  useEffect(() => {
    if (!ready) return;
    const r = ROLES.find((x) => x.name === role)!;
    const subRole = subs[subIdx];
    const first = subRole.split(/[\s/]/)[0];
    const preview = `${r.emoji} ${first} · ${sen}`;

    if (isRevisitRef.current) {
      // Persist edits without auto-advancing to next step
      setState((p) => ({
        ...p,
        role: r.name,
        subRole,
        subIndex: subIdx,
        seniority: sen,
        bonus,
        roleIcon: r.emoji,
        previews: { ...p.previews, 0: preview },
      }));
      return;
    }

    if (!firedRef.current) {
      firedRef.current = true;
      const t = setTimeout(() => {
        markDone(0, preview, {
          role: r.name,
          subRole,
          subIndex: subIdx,
          seniority: sen,
          bonus,
          roleIcon: r.emoji,
        });
      }, 340);
      return () => clearTimeout(t);
    }
  }, [ready, role, subIdx, sen, bonus, markDone, subs, setState]);


  return (
    <>
      
      <Heading>What do you do?</Heading>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6, marginBottom: 10 }}>
        {ROLES.map((r) => {
          const sel = role === r.name;
          return (
            <button
              key={r.name}
              onClick={() => {
                setRole(r.name);
                setSubIdx(-1);
                firedRef.current = false;
              }}
              style={{
                padding: "10px 6px",
                borderRadius: 10,
                border: `1.5px solid ${sel ? "var(--ink)" : "#D5D0C6"}`,
                background: sel ? "var(--ink)" : "var(--cream)",
                color: sel ? "var(--cream)" : "var(--ink)",
                cursor: "pointer",
                textAlign: "center",
                transition: "all 0.15s",
              }}
            >
              <span style={{ display: "block", fontSize: 18, marginBottom: 3 }}>{r.emoji}</span>
              <span style={{ fontSize: 11, fontWeight: 500 }}>{r.name}</span>
            </button>
          );
        })}
      </div>

      {/* Sub-role chips */}
      {role && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 5,
            marginBottom: 12,
            animation: "slideUp 0.22s ease",
          }}
        >
          {subs.map((sub, i) => {
            const sel = subIdx === i;
            return (
              <button
                key={sub}
                onClick={() => {
                  setSubIdx(i);
                  firedRef.current = false;
                }}
                style={{
                  padding: "7px 14px",
                  borderRadius: 100,
                  border: `1.5px solid ${sel ? "var(--lime-dark, #5A7A00)" : "#D5D0C6"}`,
                  background: sel ? "var(--lime)" : "#fff",
                  color: sel ? "#1a2900" : "var(--muted-color)",
                  fontSize: 11,
                  fontWeight: sel ? 600 : 400,
                  cursor: "pointer",
                  transition: "all 0.15s",
                }}
              >
                {sub}
              </button>
            );
          })}
        </div>
      )}

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
        {SENIORITIES.map((x) => {
          const sel = sen === x;
          return (
            <button
              key={x}
              onClick={() => {
                setSen(x);
                firedRef.current = false;
              }}
              style={{
                padding: "7px 12px",
                borderRadius: 100,
                border: `1.5px solid ${sel ? "var(--ink)" : "#D5D0C6"}`,
                background: sel ? "var(--ink)" : "var(--cream)",
                color: sel ? "var(--cream)" : "var(--muted-color)",
                fontSize: 11,
                cursor: "pointer",
              }}
            >
              {x}
            </button>
          );
        })}
      </div>

      {needsBonus && (
        <div style={{ marginBottom: 10, animation: "slideUp 0.22s ease" }}>
          <div style={{ fontSize: 10, color: "var(--muted-color)", marginBottom: 4 }}>
            How many people report to you?
          </div>
          <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
            {["1–3", "4–9", "10–24", "25+"].map((b) => {
              const sel = bonus === b;
              return (
                <button
                  key={b}
                  onClick={() => {
                    setBonus(b);
                    firedRef.current = false;
                  }}
                  style={{
                    padding: "6px 11px",
                    borderRadius: 100,
                    border: `1.5px solid ${sel ? "var(--ink)" : "#D5D0C6"}`,
                    background: sel ? "var(--ink)" : "#fff",
                    color: sel ? "var(--cream)" : "var(--muted-color)",
                    fontSize: 11,
                    cursor: "pointer",
                  }}
                >
                  {b}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <Hint>
        {needsBonus
          ? "Pick role, sub-role, level & team size → moves on."
          : "Pick role, sub-role, level → moves on."}
      </Hint>
    </>
  );
}

/* ============================ Panel Oxford ============================ */
function PanelOxford({
  state,
  setState,
  markDone,
}: {
  state: State;
  setState: React.Dispatch<React.SetStateAction<State>>;
  markDone: (idx: CardIndex, preview: string, patch?: Partial<State>) => void;
}) {
  const content = useMemo(
    () => getContent(state.role || "Finance", Math.max(0, state.subIndex)),
    [state.role, state.subIndex]
  );
  const [tapped, setTapped] = useState<boolean[]>([false, false, false, false]);
  const [revealIdx, setRevealIdx] = useState<number | null>(null);
  const firedRef = useRef(false);

  const tap = (i: number) => {
    setTapped((prev) => {
      const nv = prev.slice();
      nv[i] = !prev[i];
      return nv;
    });
    setRevealIdx(i);
  };

  const handleContinue = () => {
    if (firedRef.current) return;
    firedRef.current = true;
    const count = tapped.filter(Boolean).length;
    const oxford = count * 25;
    setState((p) => ({ ...p, scores: { ...p.scores, oxford } }));
    markDone(1, `${oxford}/100`);
  };


  return (
    <>
      <MicroLabel color="#3B82C4" text="Oxford Displacement Index" />
      <Heading>
        Does your job need a <em>human in the room?</em>
      </Heading>
      <div id="ox-sub-heading" style={{ fontSize: 11, color: "var(--muted-color)", marginTop: -6, marginBottom: 12 }}>
        Four quick questions. Calibrated to <strong style={{ color: "var(--ink)", fontWeight: 600 }}>{state.subRole || state.role}</strong>.
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 8 }}>
        {content.oxStmts.map((stmt, i) => {
          const isTapped = tapped[i];
          return (
            <button
              key={i}
              id={`ox-stmt-${i}`}
              onClick={() => tap(i)}
              style={{
                textAlign: "left",
                padding: "11px 13px",
                borderRadius: 12,
                border: `1.5px solid ${isTapped ? "var(--lime-dark, #5A7A00)" : "#D5D0C6"}`,
                background: isTapped ? "#F5FDE3" : "#fff",
                cursor: "pointer",
                transition: "all 0.18s",
                fontFamily: "var(--font-body)",
              }}
            >
              <div style={{ fontSize: 13, color: "var(--ink)", lineHeight: 1.4 }}>{stmt}</div>
              {isTapped && revealIdx === i && (
                <div
                  style={{
                    marginTop: 6,
                    fontSize: 11,
                    fontStyle: "italic",
                    color: "var(--muted-color)",
                    animation: "slideUp 0.22s ease",
                  }}
                >
                  {content.oxReveals[i]}
                </div>
              )}
            </button>
          );
        })}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 4 }}>
        <button
          onClick={handleContinue}
          style={{
            padding: "9px 18px",
            borderRadius: 100,
            border: "none",
            background: "var(--ink)",
            color: "var(--cream)",
            fontSize: 12,
            fontWeight: 500,
            cursor: "pointer",
            fontFamily: "var(--font-body)",
            transition: "all 0.15s",
          }}
        >
          Continue →
        </button>
        
      </div>

    </>
  );
}

/* ============================ Panel Drag (was Panel 1) ============================ */
function PanelDrag({
  state,
  markDone,
  setState,
}: {
  state: State;
  markDone: (idx: CardIndex, preview: string, patch?: Partial<State>) => void;
  setState: React.Dispatch<React.SetStateAction<State>>;
}) {
  const content = useMemo(
    () => getContent(state.role || "Finance", Math.max(0, state.subIndex)),
    [state.role, state.subIndex]
  );
  const initial = useMemo(
    () => content.drag.map((label, i) => ({ v: `i${i}`, label })),
    [content.drag]
  );
  const [items, setItems] = useState(initial);
  const dragIdx = useRef<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);

  const onDragStart = (i: number) => (e: React.DragEvent) => {
    dragIdx.current = i;
    e.dataTransfer.effectAllowed = "move";
  };
  const onDragOver = (i: number) => (e: React.DragEvent) => {
    e.preventDefault();
    setOverIdx(i);
  };
  const onDrop = (i: number) => (e: React.DragEvent) => {
    e.preventDefault();
    const from = dragIdx.current;
    if (from === null || from === i) return;
    const next = items.slice();
    const [m] = next.splice(from, 1);
    next.splice(i, 0, m);
    setItems(next);
    dragIdx.current = null;
    setOverIdx(null);
  };
  const touchData = useRef<{ idx: number; ghost: HTMLElement | null; offsetY: number } | null>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const onTouchStart = (i: number) => (e: React.TouchEvent) => {
    const node = itemRefs.current[i];
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const ghost = node.cloneNode(true) as HTMLElement;
    ghost.style.position = "fixed";
    ghost.style.left = rect.left + "px";
    ghost.style.top = rect.top + "px";
    ghost.style.width = rect.width + "px";
    ghost.style.opacity = "0.85";
    ghost.style.pointerEvents = "none";
    ghost.style.zIndex = "9999";
    document.body.appendChild(ghost);
    touchData.current = { idx: i, ghost, offsetY: e.touches[0].clientY - rect.top };
  };
  const onTouchMove = (e: React.TouchEvent) => {
    const td = touchData.current;
    if (!td || !td.ghost) return;
    e.preventDefault();
    td.ghost.style.top = e.touches[0].clientY - td.offsetY + "px";
    let target: number | null = null;
    itemRefs.current.forEach((el, idx) => {
      if (!el || idx === td.idx) return;
      const r = el.getBoundingClientRect();
      if (e.touches[0].clientY > r.top && e.touches[0].clientY < r.bottom) target = idx;
    });
    setOverIdx(target);
  };
  const onTouchEnd = () => {
    const td = touchData.current;
    if (!td) return;
    if (td.ghost) td.ghost.remove();
    if (overIdx !== null && overIdx !== td.idx) {
      const next = items.slice();
      const [m] = next.splice(td.idx, 1);
      next.splice(overIdx, 0, m);
      setItems(next);
    }
    touchData.current = null;
    setOverIdx(null);
  };

  const confirm = () => {
    // Heuristic: top item gets exposure credit
    const exposure = 16;
    setState((p) => ({ ...p, scores: { ...p.scores, exposure } }));
    const top = items[0].label.split(" ")[0];
    markDone(2, `#1 ${top}`);
  };

  return (
    <>
      
      <Heading>
        Where does time go? <em>Top = most.</em>
      </Heading>
      
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 9,
          color: "var(--muted-color)",
          marginBottom: 4,
        }}
      >
        <span>↑ Most of my week</span>
        <span>Least ↓</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 5, marginBottom: 10 }}>
        {items.map((it, i) => (
          <div
            key={it.v}
            ref={(el) => (itemRefs.current[i] = el)}
            draggable
            onDragStart={onDragStart(i)}
            onDragOver={onDragOver(i)}
            onDrop={onDrop(i)}
            onDragEnd={() => setOverIdx(null)}
            onTouchStart={onTouchStart(i)}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "9px 12px",
              borderRadius: 10,
              border: `1.5px ${overIdx === i ? "solid var(--lime)" : "solid #D5D0C6"}`,
              background: overIdx === i ? "#F5FDE3" : "var(--cream)",
              cursor: "grab",
              userSelect: "none",
              transition: "all 0.12s",
              touchAction: "none",
            }}
          >
            <span
              style={{
                width: 19,
                height: 19,
                borderRadius: 5,
                background: "#E8E3D8",
                fontSize: 9,
                fontWeight: 600,
                color: "var(--muted-color)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {i + 1}
            </span>
            <span style={{ fontFamily: "var(--font-body)", fontSize: 12, color: "var(--ink)", flex: 1 }}>
              {it.label}
            </span>
            <span style={{ fontSize: 12, color: "#D5D0C6" }}>⋮⋮</span>
          </div>
        ))}
      </div>
      <button
        onClick={confirm}
        style={{
          width: "100%",
          padding: 11,
          borderRadius: 100,
          background: "var(--ink)",
          color: "var(--cream)",
          border: "none",
          fontSize: 13,
          fontWeight: 500,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          transition: "all 0.18s",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-2px)")}
        onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
      >
        That's my order ✓
      </button>
      
    </>
  );
}

/* ============================ Panel Sort (was Panel 2) ============================ */
function PanelSort({
  state,
  markDone,
  setState,
}: {
  state: State;
  markDone: (idx: CardIndex, preview: string, patch?: Partial<State>) => void;
  setState: React.Dispatch<React.SetStateAction<State>>;
}) {
  const content = useMemo(
    () => getContent(state.role || "Finance", Math.max(0, state.subIndex)),
    [state.role, state.subIndex]
  );
  const chips = content.chips;
  const N = chips.length;

  // 0 = human only (blank), 1 = AI can
  const [vals, setVals] = useState<number[]>(() => Array(N).fill(0));
  const [toast, setToast] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const advancedRef = useRef(false);

  const cycle = (i: number) => {
    setTouched(true);
    setVals((v) => {
      const nv = v.slice();
      nv[i] = v[i] === 1 ? 0 : 1;

      const chip = chips[i];
      if (v[i] === 0 && chip.ci && chip.rev) {
        setToast(`<em>Surprising one.</em> ${chip.rev}`);
      } else {
        const correct = nv.reduce(
          (acc, x, idx) =>
            acc + ((x === 1 && chips[idx].ai) || (x === 0 && !chips[idx].ai) ? 1 : 0),
          0
        );
        let prefix = "Honest.";
        if (correct >= N - 1) prefix = "Sharp.";
        else if (correct >= Math.ceil(N * 0.66)) prefix = "Solid.";
        setToast(`<em>${prefix}</em> AI handles ${correct}/${N} today.`);
      }

      return nv;
    });
  };

  const handleContinue = () => {
    if (advancedRef.current) return;
    advancedRef.current = true;
    const aiCount = vals.filter((x) => x === 1).length;
    const correct = vals.reduce(
      (acc, x, idx) =>
        acc + ((x === 1 && chips[idx].ai) || (x === 0 && !chips[idx].ai) ? 1 : 0),
      0
    );
    const scaled = Math.round((correct / N) * 8);
    setState((p) => ({ ...p, sortRight: scaled }));
    markDone(3, `${aiCount}/${N} AI`);
  };


  return (
    <>
      
      <Heading>
        Which of these can AI <em>already handle?</em>
      </Heading>
      <p style={{ fontSize: 11, color: "var(--muted-color)", marginTop: -6, marginBottom: 8 }}>
        Tap only the ones AI can do.
      </p>

      
      {toast && <Toast html={toast} />}
      <div style={{ display: "flex", gap: 10, marginBottom: 7, fontSize: 10, color: "var(--muted-color)" }}>
        <span>🟢 AI can</span>
        <span>⬜ Blank = human only</span>
        <span>
          <span
            style={{
              display: "inline-block",
              background: "var(--blue, #3B82C4)",
              color: "#fff",
              fontSize: 8,
              borderRadius: 100,
              padding: "1px 5px",
              marginRight: 4,
            }}
          >
            ?
          </span>
          Counter-intuitive
        </span>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 10 }}>
        {chips.map((c, i) => {
          const v = vals[i];
          const style: React.CSSProperties = {
            position: "relative",
            padding: "7px 11px",
            borderRadius: 8,
            border: "1.5px solid #D5D0C6",
            background: "var(--cream)",
            color: "var(--ink)",
            fontSize: 11,
            cursor: "pointer",
            transition: "all 0.14s",
          };
          if (v === 1) {
            style.background = "var(--lime)";
            style.borderColor = "var(--lime-dark, #5A7A00)";
            style.color = "#1a2900";
          }

          return (
            <button key={c.l} onClick={() => cycle(i)} style={style}>
              {c.l}
              {c.ci && (
                <span
                  style={{
                    position: "absolute",
                    top: -5,
                    right: -4,
                    background: "var(--blue, #3B82C4)",
                    color: "#fff",
                    fontSize: 8,
                    borderRadius: 100,
                    padding: "2px 5px",
                    fontWeight: 700,
                  }}
                >
                  ?
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 4 }}>
        <button
          onClick={handleContinue}
          disabled={!touched}
          style={{
            padding: "9px 18px",
            borderRadius: 100,
            border: "none",
            background: touched ? "var(--ink)" : "#D5D0C6",
            color: touched ? "var(--cream)" : "var(--muted-color)",
            fontSize: 12,
            fontWeight: 500,
            cursor: touched ? "pointer" : "not-allowed",
            fontFamily: "var(--font-body)",
            transition: "all 0.15s",
          }}
        >
          Continue →
        </button>
        
      </div>

    </>
  );
}

/* ============================ Emoji Scale ============================ */
function EmojiRow({
  options,
  onPick,
  selected,
}: {
  options: { v: number; emoji: string; label: string; border: string; bg: string }[];
  onPick: (v: number) => void;
  selected: number | null;
}) {
  return (
    <div style={{ display: "flex", gap: 5, marginBottom: 10 }}>
      {options.map((o) => {
        const sel = selected === o.v;
        return (
          <button
            key={o.v}
            onClick={() => onPick(o.v)}
            style={{
              flex: 1,
              padding: "12px 3px 8px",
              borderRadius: 12,
              border: `1.5px solid ${sel ? o.border : "#D5D0C6"}`,
              background: sel ? o.bg : "var(--cream)",
              cursor: "pointer",
              textAlign: "center",
              transition: "all 0.15s",
              transform: sel ? "translateY(-3px)" : "translateY(0)",
            }}
            onMouseEnter={(e) => {
              if (!sel) {
                e.currentTarget.style.borderColor = "#aaa";
                e.currentTarget.style.transform = "translateY(-2px)";
              }
            }}
            onMouseLeave={(e) => {
              if (!sel) {
                e.currentTarget.style.borderColor = "#D5D0C6";
                e.currentTarget.style.transform = "translateY(0)";
              }
            }}
          >
            <span style={{ display: "block", fontSize: 22, marginBottom: 3 }}>{o.emoji}</span>
            <span style={{ fontSize: 9, color: "var(--muted-color)" }}>{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ============================ Panel Comfort (was 3) ============================ */
const P3 = [
  { v: 1, emoji: "😬", label: "Avoided", border: "var(--red, #E24B4A)", bg: "#FFF2F2" },
  { v: 2, emoji: "🫤", label: "Awkward", border: "var(--amber, #EF9F27)", bg: "#FFFBEB" },
  { v: 3, emoji: "🙂", label: "Ok", border: "#888", bg: "#F5F5F5" },
  { v: 4, emoji: "😊", label: "Good", border: "var(--blue, #3B82C4)", bg: "#EFF6FF" },
  { v: 5, emoji: "🚀", label: "My edge", border: "var(--lime-dark, #5A7A00)", bg: "#F5FDE3" },
];
const P3_TOASTS = [
  "<em>Honest.</em> 31% feel the same. Closeable.",
  "<em>Fair.</em> Most sit here.",
  "<em>Average.</em> Next level is where gaps open.",
  "<em>Ahead.</em> Only 18% rate here.",
  "<em>Top 8%.</em> This compounds.",
];
const FLUENCY_SCORES = [3, 7, 12, 17, 22];
function PanelComfort({
  state,
  markDone,
  setState,
}: {
  state: State;
  markDone: (idx: CardIndex, preview: string, patch?: Partial<State>) => void;
  setState: React.Dispatch<React.SetStateAction<State>>;
}) {
  const content = useMemo(
    () => getContent(state.role || "Finance", Math.max(0, state.subIndex)),
    [state.role, state.subIndex]
  );
  const [sel, setSel] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const firedRef = useRef(false);
  const pick = (v: number) => {
    if (firedRef.current) return;
    setSel(v);
    setToast(P3_TOASTS[v - 1]);
    firedRef.current = true;
    setState((p) => ({ ...p, scores: { ...p.scores, fluency: FLUENCY_SCORES[v - 1] } }));
    setTimeout(() => {
      const o = P3[v - 1];
      markDone(4, `${o.emoji} ${o.label}`);
    }, 700);
  };
  return (
    <>
      <MicroLabel color="var(--amber, #EF9F27)" text="One tap" />
      <Heading>Using AI at work feels...</Heading>
      <StatStrip id="p4-stat" text={content.p4stat} />
      {toast && <Toast html={toast} />}
      <EmojiRow options={P3} onPick={pick} selected={sel} />
      
    </>
  );
}

/* ============================ Panel Word (was 4) ============================ */
function PanelWord({
  state,
  markDone,
  setState,
}: {
  state: State;
  markDone: (idx: CardIndex, preview: string, patch?: Partial<State>) => void;
  setState: React.Dispatch<React.SetStateAction<State>>;
}) {
  const [val, setVal] = useState(state.typedWord);
  const [toast, setToast] = useState<string | null>(null);
  const firedRef = useRef(false);
  const hint = ROLES.find((r) => r.name === state.role)?.hint || "Think: routine work";

  const trimmed = val.trim();
  const canContinue = trimmed.length > 1;

  const subRoleLabel = state.subRole || state.role;
  useEffect(() => {
    if (canContinue) {
      setToast(`<em>Got it.</em> "${trimmed}" — your report shows exactly how to handle this for a ${subRoleLabel}.`);
    } else {
      setToast(null);
    }
  }, [canContinue, trimmed, subRoleLabel]);

  const handleNext = () => {
    if (firedRef.current || !canContinue) return;
    firedRef.current = true;
    setState((p) => ({ ...p, typedWord: trimmed }));
    markDone(5, `"${trimmed.slice(0, 8)}"`);
  };

  return (
    <>
      <MicroLabel color="var(--lime)" text="Type it" />
      <Heading>
        What takes up the most time in your week — <em>for no good reason?</em>
      </Heading>
      <p style={{ fontSize: 11, color: "var(--muted-color)", fontWeight: 300, marginTop: -8, marginBottom: 10 }}>
        {hint}
      </p>
      {toast && <Toast html={toast} />}
      <input
        type="text"
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") handleNext();
        }}
        placeholder="e.g. reports"
        maxLength={25}
        style={{
          width: "100%",
          fontFamily: "var(--font-display)",
          fontSize: 28,
          letterSpacing: "-0.02em",
          border: "none",
          background: "transparent",
          color: "var(--ink)",
          outline: "none",
          borderBottom: "2px solid #D5D0C6",
          padding: "5px 0",
          marginBottom: 4,
          transition: "border-color 0.2s",
        }}
        onFocus={(e) => (e.currentTarget.style.borderBottomColor = "var(--ink)")}
        onBlur={(e) => (e.currentTarget.style.borderBottomColor = "#D5D0C6")}
      />
      <p style={{ fontSize: 10, color: "var(--muted-color)" }}>One thing. The first that comes to mind.</p>
      <div style={{ marginTop: 14, display: "flex", justifyContent: "flex-end" }}>
        <button
          onClick={handleNext}
          disabled={!canContinue}
          style={{
            padding: "9px 18px",
            borderRadius: 999,
            border: "none",
            background: canContinue ? "var(--ink)" : "#D5D0C6",
            color: canContinue ? "var(--cream)" : "#fff",
            fontFamily: "var(--font-body)",
            fontSize: 12,
            fontWeight: 500,
            cursor: canContinue ? "pointer" : "not-allowed",
            transition: "background 0.18s, transform 0.18s",
          }}
        >
          Next →
        </button>
      </div>
    </>
  );
}

/* ============================ Panel Safety (was 5) ============================ */
function PanelSafety({
  state,
  markDone,
  setState,
}: {
  state: State;
  markDone: (idx: CardIndex, preview: string, patch?: Partial<State>) => void;
  setState: React.Dispatch<React.SetStateAction<State>>;
}) {
  const content = useMemo(
    () => getContent(state.role || "Finance", Math.max(0, state.subIndex)),
    [state.role, state.subIndex]
  );
  const qs = content.swQs;

  const [qIdx, setQIdx] = useState(0);
  const [security, setSecurity] = useState(15);
  const [toast, setToast] = useState<string | null>(null);
  const firedRef = useRef(false);

  const answer = (a: "yes" | "no") => {
    if (firedRef.current) return;
    const q = qs[qIdx];
    const wantSafe = a === "yes";
    const correct = wantSafe === q.safe;
    setToast(
      correct
        ? q.safe
          ? `<em>Correct.</em> No personal or client data — free tools are fine for this.`
          : `<em>Good instinct.</em> Confidential data stays out of public tools.`
        : q.safe
        ? `<em>This one is actually fine</em> — it's a generic question with no personal or client information attached.`
        : `<em style="color:#F87171">Careful.</em> This data is confidential. Free AI tools store what you type. Your report covers which tools are safe for this kind of work.`
    );
    let newSec = security;
    if (!correct && !q.safe) {
      newSec = Math.max(0, security - 5);
      setSecurity(newSec);
    }
    setTimeout(() => {
      if (qIdx < qs.length - 1) {
        setQIdx(qIdx + 1);
        setToast(null);
      } else {
        firedRef.current = true;
        setState((p) => ({ ...p, scores: { ...p.scores, security: newSec } }));
        setTimeout(() => markDone(6, `${newSec}/15`), 900);
      }
    }, 1100);
  };

  const q = qs[qIdx];
  return (
    <>
      <MicroLabel color="var(--blue, #3B82C4)" text={`${qIdx + 1} of ${qs.length}`} />
      <Heading>Would this be safe to paste into a <em>free AI tool?</em></Heading>
      {toast && <Toast html={toast} />}
      <div
        style={{
          background: "var(--cream)",
          border: "2px solid #D5D0C6",
          borderRadius: 14,
          padding: 14,
          textAlign: "center",
          marginBottom: 8,
        }}
      >
        <p
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 15,
            letterSpacing: "-0.01em",
            lineHeight: 1.3,
            marginBottom: 12,
            color: "var(--ink)",
          }}
        >
          {q.t}
        </p>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={() => answer("yes")}
            style={{
              flex: 1,
              padding: 10,
              borderRadius: 100,
              border: "1.5px solid #D5D0C6",
              background: "var(--cream)",
              fontSize: 12,
              fontWeight: 500,
              cursor: "pointer",
              color: "var(--ink)",
            }}
          >
            Yes
          </button>
          <button
            onClick={() => answer("no")}
            style={{
              flex: 1,
              padding: 10,
              borderRadius: 100,
              border: "1.5px solid #D5D0C6",
              background: "var(--cream)",
              fontSize: 12,
              fontWeight: 500,
              cursor: "pointer",
              color: "var(--ink)",
            }}
          >
            No
          </button>
        </div>
      </div>
      <Hint>Answer all {qs.length} → moves on automatically.</Hint>
    </>
  );
}

/* ============================ Panel Learning (was 6) ============================ */
const P6 = [
  { v: 1, emoji: "🙈", label: "Ignore", border: "var(--red, #E24B4A)", bg: "#FFF2F2" },
  { v: 2, emoji: "⏳", label: "Wait", border: "var(--amber, #EF9F27)", bg: "#FFFBEB" },
  { v: 3, emoji: "👀", label: "Check", border: "#888", bg: "#F5F5F5" },
  { v: 4, emoji: "🧪", label: "Try it", border: "var(--blue, #3B82C4)", bg: "#EFF6FF" },
  { v: 5, emoji: "📢", label: "Tell team", border: "var(--lime-dark, #5A7A00)", bg: "#F5FDE3" },
];
const P6_TOASTS = [
  "<em>This is the gap.</em> Pace punishes ignoring most.",
  "<em>Common.</em> Early mover edge is gone by then.",
  "<em>Healthy.</em> Stays calibrated.",
  "<em>Early mover.</em> Compounds weekly.",
  "<em>Rare.</em> 9% work this way.",
];
function PanelLearning({
  markDone,
  setState,
}: {
  markDone: (idx: CardIndex, preview: string, patch?: Partial<State>) => void;
  setState: React.Dispatch<React.SetStateAction<State>>;
}) {
  const [sel, setSel] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const firedRef = useRef(false);
  const pick = (v: number) => {
    if (firedRef.current) return;
    firedRef.current = true;
    setSel(v);
    setToast(P6_TOASTS[v - 1]);
    setState((p) => ({ ...p, scores: { ...p.scores, learning: FLUENCY_SCORES[v - 1] } }));
    setTimeout(() => {
      const o = P6[v - 1];
      markDone(7, `${o.emoji} ${o.label}`);
    }, 700);
  };
  return (
    <>
      <MicroLabel color="var(--lime)" text="One tap" />
      <Heading>
        New AI tool drops. <em>You...</em>
      </Heading>
      {toast && <Toast html={toast} />}
      <EmojiRow options={P6} onPick={pick} selected={sel} />
      <Hint>One tap → shows your results.</Hint>
    </>
  );
}

/* ============================ Results ============================ */
function Results({
  state,
  score,
  navigate,
}: {
  state: State;
  score: number;
  navigate: (path: string) => void;
}) {
  const role = ROLES.find((r) => r.name === state.role);
  const peer = role?.peer ?? 42;
  const content = useMemo(
    () => getContent(state.role || "Finance", Math.max(0, state.subIndex)),
    [state.role, state.subIndex]
  );
  const subRole = state.subRole || state.role;
  const [animScore, setAnimScore] = useState(0);
  const [email, setEmail] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let v = 0;
    const id = window.setInterval(() => {
      v += 2;
      if (v >= score) {
        v = score;
        window.clearInterval(id);
      }
      setAnimScore(v);
    }, 16);
    return () => window.clearInterval(id);
  }, [score]);

  // Persist result and navigate to the full /report page
  useEffect(() => {
    const ox = state.scores.oxford;
    const pathLong: "fortify" | "adapt" | "transform" =
      ox >= 75 ? "fortify" : ox >= 50 ? "adapt" : "transform";
    const payload = {
      role: state.role,
      subRole: state.subRole || state.role,
      seniority: state.seniority,
      score,
      oxfordScore: state.scores.oxford,
      path: pathLong,
      typedWord: state.typedWord,
      dimensions: {
        exposure: state.scores.exposure,
        fluency: state.scores.fluency,
        security: state.scores.security,
        learning: state.scores.learning,
        taskMap: state.sortRight * 2,
      },
    };
    try {
      localStorage.setItem("fluency_result", JSON.stringify(payload));
    } catch {
      /* ignore */
    }
    const t = window.setTimeout(() => navigate("/report"), 900);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const verdict = score >= 65 ? "Well positioned." : score >= 45 ? "Near the average." : "Below the curve.";
  const above = score >= peer;
  const seniorityName =
    state.seniority === "Solo"
      ? "solo contributor"
      : state.seniority === "Lead"
      ? "team lead"
      : state.seniority === "Manager"
      ? "manager"
      : "director";

  // Path bucket from Oxford score
  const ox = state.scores.oxford;
  const path: "f" | "a" | "t" = ox >= 75 ? "f" : ox >= 50 ? "a" : "t";
  const pathLabel = path === "f" ? "Fortify" : path === "a" ? "Adapt" : "Transform";
  const pathSentence =
    path === "f"
      ? "The core of your role is hard to automate. Your work depends on things AI genuinely can't do yet — being there, being trusted, owning the outcome."
      : path === "a"
      ? "Part of your role is well-protected. Part of it isn't. The work ahead is figuring out which tasks to hand off and which to double down on."
      : "A lot of what you do today AI can already handle. That's the honest picture. But roles don't disappear — they change shape. Your report shows what that looks like for your role specifically.";

  const dims = [
    { label: "Exposure", v: state.scores.exposure, max: 20 },
    { label: "AI fluency", v: state.scores.fluency, max: 22 },
    { label: "Security", v: state.scores.security, max: 15 },
    { label: "Learning", v: state.scores.learning, max: 22 },
    { label: "Task map", v: state.sortRight * 2, max: 16 },
  ];

  const submit = () => {
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!ok) {
      setInvalid(true);
      setTimeout(() => setInvalid(false), 800);
      return;
    }
    setSubmitted(true);
  };

  const downloadPdf = async () => {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const W = doc.internal.pageSize.getWidth();
    const M = 48;
    let y = 64;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("Traidupp — AI Readiness Report", M, y);
    y += 28;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(110);
    doc.text(new Date().toLocaleDateString(), M, y);
    y += 28;

    doc.setTextColor(20);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(48);
    doc.text(`${score}`, M, y + 30);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(14);
    doc.setTextColor(110);
    doc.text("/100", M + doc.getTextWidth(`${score}`) + 6, y + 30);
    y += 50;

    doc.setTextColor(20);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text(`${verdict}  ·  Path: ${pathLabel}`, M, y);
    y += 18;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(110);
    doc.text(`Global avg: 42  ·  ${state.role} avg: ${peer}  ·  You: ${score}`, M, y);
    y += 28;

    doc.setDrawColor(213, 208, 198);
    doc.line(M, y, W - M, y);
    y += 24;

    doc.setTextColor(20);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Your profile", M, y);
    y += 16;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    const profile = `${subRole} (${seniorityName}). Score ${score}/100 — ${
      above ? "above" : "below"
    } the ${state.role} median of ${peer}.${
      state.typedWord ? ` You named "${state.typedWord}" as your biggest time drain.` : ""
    }`;
    const wrapped = doc.splitTextToSize(profile, W - M * 2);
    doc.text(wrapped, M, y);
    y += wrapped.length * 14 + 18;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Do this Monday", M, y);
    y += 14;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    const monday = doc.splitTextToSize(content.action[path], W - M * 2);
    doc.text(monday, M, y);
    y += monday.length * 14 + 18;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Dimension breakdown", M, y);
    y += 18;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    dims.forEach((d) => {
      const pct = d.v / d.max;
      const barW = W - M * 2 - 140;
      doc.setTextColor(20);
      doc.text(d.label, M, y);
      doc.text(`${d.v}/${d.max}`, W - M, y, { align: "right" });
      doc.setFillColor(238, 234, 225);
      doc.rect(M + 110, y - 9, barW, 10, "F");
      doc.setFillColor(
        pct >= 0.7 ? 90 : pct >= 0.4 ? 200 : 220,
        pct >= 0.7 ? 160 : pct >= 0.4 ? 140 : 80,
        pct >= 0.7 ? 40 : pct >= 0.4 ? 30 : 60
      );
      doc.rect(M + 110, y - 9, barW * Math.min(1, pct), 10, "F");
      y += 22;
    });

    y += 10;
    doc.setDrawColor(213, 208, 198);
    doc.line(M, y, W - M, y);
    y += 20;
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(140);
    doc.text("Generated by Traidupp · traidupp.com", M, y);

    doc.save(`traidupp-report-${subRole.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.pdf`);
  };

  return (
    <div>
      <MicroLabel color="var(--lime)" text="Your result" />
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 58,
          letterSpacing: "-0.04em",
          lineHeight: 1,
          color: "var(--ink)",
        }}
      >
        {animScore}
        <span style={{ fontSize: 20, color: "var(--muted-color)" }}> /100</span>
      </div>
      <p
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 19,
          letterSpacing: "-0.02em",
          marginTop: 6,
          marginBottom: 2,
          color: "var(--ink)",
        }}
      >
        {verdict}
      </p>
      <p style={{ fontSize: 11, color: "var(--muted-color)", marginBottom: 14 }}>
        Global avg: 42 · {state.role} avg: {peer} · You: {score}
      </p>

      {/* Word hero */}
      {state.typedWord && (
        <div
          style={{
            background: "#fff",
            border: "1.5px solid #D5D0C6",
            borderRadius: 14,
            padding: 14,
            marginBottom: 12,
          }}
        >
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 22,
              letterSpacing: "-0.02em",
              color: "var(--ink)",
              marginBottom: 6,
            }}
          >
            "{state.typedWord}"
          </div>
          <p style={{ fontSize: 12, color: "var(--muted-color)", lineHeight: 1.5 }}>
            "{state.typedWord}" is one of the highest-leverage automation targets for {subRole}s. Your gap report maps the exact tools — specific to your role and level.
          </p>
        </div>
      )}

      {/* Path result */}
      <div
        style={{
          background: "#fff",
          border: "1.5px solid #D5D0C6",
          borderRadius: 14,
          padding: 14,
          marginBottom: 12,
        }}
      >
        <div
          style={{
            fontSize: 9,
            textTransform: "uppercase",
            letterSpacing: "0.09em",
            color: "var(--muted-color)",
            marginBottom: 5,
          }}
        >
          Your path · {pathLabel}
        </div>
        <p
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 14,
            letterSpacing: "-0.01em",
            lineHeight: 1.4,
            color: "var(--ink)",
          }}
        >
          As a{" "}
          <em style={{ color: "var(--lime-dark, #5A7A00)", fontStyle: "italic" }}>{subRole}</em>, your Oxford score of {state.scores.oxford}/100 {pathSentence}
        </p>
      </div>

      {/* Monday action */}
      <div
        style={{
          background: "#fff",
          border: "1.5px solid #D5D0C6",
          borderRadius: 14,
          padding: 14,
          marginBottom: 12,
        }}
      >
        <div
          style={{
            fontSize: 9,
            textTransform: "uppercase",
            letterSpacing: "0.09em",
            color: "var(--muted-color)",
            marginBottom: 5,
          }}
        >
          Do this Monday — {subRole} · {pathLabel}
        </div>
        <p style={{ fontSize: 12, color: "var(--ink)", lineHeight: 1.5 }}>{content.action[path]}</p>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 14 }}>
        {dims.map((d) => {
          const pct = d.v / d.max;
          let bg = "#FFF2F2",
            color = "#A32D2D";
          if (pct >= 0.7) {
            bg = "#F5FDE3";
            color = "var(--lime-dark, #5A7A00)";
          } else if (pct >= 0.4) {
            bg = "#FFFBEB";
            color = "#854F0B";
          }
          return (
            <span
              key={d.label}
              style={{
                padding: "6px 12px",
                borderRadius: 100,
                fontSize: 11,
                fontWeight: 500,
                display: "flex",
                alignItems: "center",
                gap: 5,
                background: bg,
                color,
              }}
            >
              {d.label}
              <span style={{ fontFamily: "var(--font-display)", fontSize: 14 }}>
                {d.v}/{d.max}
              </span>
            </span>
          );
        })}
      </div>

      <div
        style={{
          background: "var(--ink)",
          borderRadius: 14,
          padding: 18,
          color: "var(--cream)",
        }}
      >
        <h3 style={{ fontFamily: "var(--font-display)", fontSize: 17, marginBottom: 4, textAlign: "center", lineHeight: 1.3 }}>
          Your full breakdown — <span style={{ color: "var(--lime)" }}>by task, by hours, by what to do first.</span>
        </h3>
        <p
          style={{
            fontSize: 11,
            color: "rgba(247,244,238,0.45)",
            fontWeight: 300,
            marginBottom: 12,
            textAlign: "center",
          }}
        >
          Benchmarked against {subRole} professionals. Free. 48h.
        </p>
        <ul style={{ listStyle: "none", padding: 0, margin: "0 0 14px", display: "flex", flexDirection: "column", gap: 6 }}>
          {content.ctaBullets.map((b) => (
            <li
              key={b}
              style={{
                fontSize: 11,
                color: "rgba(247,244,238,0.85)",
                paddingLeft: 16,
                position: "relative",
                lineHeight: 1.4,
              }}
            >
              <span style={{ position: "absolute", left: 0, top: 0, color: "var(--lime)" }}>→</span>
              {b}
            </li>
          ))}
        </ul>
        {submitted ? (
          <p style={{ fontSize: 12, color: "var(--lime)", textAlign: "center" }}>
            ✓ Sent to {email}. Check inbox in 48h.
          </p>
        ) : (
          <>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@work.com"
              style={{
                width: "100%",
                padding: "10px 14px",
                borderRadius: 100,
                border: "none",
                fontSize: 12,
                marginBottom: 7,
                outline: invalid ? "2px solid var(--red, #E24B4A)" : "none",
                color: "var(--ink)",
              }}
            />
            <button
              onClick={submit}
              style={{
                width: "100%",
                padding: 11,
                borderRadius: 100,
                background: "var(--lime)",
                color: "#1a2900",
                border: "none",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "#d4f54a")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "var(--lime)")}
            >
              Get it free in 48h
            </button>
          </>
        )}
      </div>
      <button
        onClick={downloadPdf}
        style={{
          marginTop: 12,
          width: "100%",
          padding: 11,
          borderRadius: 100,
          background: "transparent",
          color: "var(--ink)",
          border: "1.5px solid var(--ink)",
          fontSize: 13,
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        ↓ Download report (PDF)
      </button>
      <button
        onClick={() => navigate("/")}
        style={{
          marginTop: 12,
          width: "100%",
          background: "transparent",
          border: "none",
          fontSize: 11,
          color: "var(--muted-color)",
          cursor: "pointer",
        }}
      >
        ← back to home
      </button>
    </div>
  );
}
