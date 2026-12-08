import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import traiduppIcon from "@/assets/traidupp-icon.png.asset.json";

const ROLES: { key: string; label: string; copy: string }[] = [
  { key: "finance", label: "Finance", copy: "Automate financial reporting prep, model scenario analysis, and summarise board materials in a fraction of the time." },
  { key: "legal", label: "Legal", copy: "Draft contract summaries, flag risk clauses, and manage due diligence workflows without touching a line of code." },
  { key: "marketing", label: "Marketing", copy: "Build briefs, repurpose content, and analyse campaign data — at the speed of the idea, not the deadline." },
  { key: "hr", label: "HR", copy: "Screen CVs, draft communications, and build onboarding flows with AI that knows your policies." },
  { key: "ops", label: "Operations", copy: "Map process bottlenecks, draft SOPs, and connect your tools — without a technical team." },
  { key: "consulting", label: "Consulting", copy: "Deliver faster research, sharper decks, and tighter client analysis. Billed at the same rate, done in half the time." },
];

const Nav = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links: { href: string; label: string }[] = [
    { href: "/workshop", label: "Workshop" },
    { href: "/veeya", label: "Expert Playbooks" },
  ];

  return (
    <nav
      className="fixed top-0 inset-x-0 z-50 h-14 flex items-center justify-between px-6 border-b transition-all"
      style={{
        background: scrolled ? "rgba(247,244,238,0.90)" : "rgba(247,244,238,0.94)",
        backdropFilter: scrolled ? "blur(14px)" : "none",
        borderColor: "var(--warm-border)",
      }}
    >
      <a href="/" className="flex items-center gap-2 font-display text-ink leading-none" style={{ fontSize: 21 }}>
        <img
          src={traiduppIcon.url}
          alt=""
          aria-hidden="true"
          className="h-6 w-6 sm:h-7 sm:w-7 object-contain block shrink-0"
        />
        <span>Traidupp</span>
      </a>
      <div className="flex items-center gap-4">
        {links.map((l) => (
          <a key={l.href} href={l.href} className="text-muted-warm hover:text-ink transition-colors" style={{ fontSize: 13 }}>
            {l.label}
          </a>
        ))}
      </div>

    </nav>
  );
};

const Hero = () => {
  const navigate = useNavigate();
  return (
    <section className="grain bg-cream" style={{ padding: "88px 1.5rem 72px" }}>
      <div className="mx-auto" style={{ maxWidth: 720 }}>
        <span
          className="fade-up inline-flex items-center rounded-full"
          style={{
            background: "var(--lime)",
            color: "#2a3d00",
            fontSize: 11,
            fontWeight: 500,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            padding: "5px 14px",
            marginBottom: 24,
            gap: 8,
            animationDelay: "0.1s",
          }}
        >
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#2a3d00", display: "inline-block" }} />
          EU AI Act Article 4 · Enforcement: August 2026
        </span>

        <h1
          className="fade-up"
          style={{
            fontSize: "clamp(40px, 6.5vw, 60px)",
            lineHeight: 1.06,
            maxWidth: 560,
            marginBottom: 20,
            animationDelay: "0.2s",
          }}
        >
          AI deployed.
          <br />
          <em>Skills aren't.</em>
        </h1>

        <p
          className="fade-up text-muted-warm"
          style={{
            fontSize: 17,
            lineHeight: 1.55,
            maxWidth: 540,
            marginBottom: 28,
            animationDelay: "0.3s",
          }}
        >
          Find out which parts of your job AI can handle right now, how much time you get back, and what only you can do.
        </p>

        <div className="fade-up flex flex-wrap items-center" style={{ gap: 16, animationDelay: "0.4s" }}>
          <button
            onClick={() => navigate("/assess")}
            className="btn-base bg-ink text-cream rounded-full"
            style={{ padding: "13px 26px", fontSize: 14, fontWeight: 500 }}
          >
            See what AI can do in your role →
          </button>
          <p className="text-muted-warm text-left" style={{ fontSize: 12, maxWidth: 280, lineHeight: 1.5, margin: 0 }}>
            Specific to your role. Based on verified data. Takes 4 minutes.
          </p>
        </div>

      </div>
    </section>
  );
};

const VillainStrip = () => {
  const navigate = useNavigate();
  const blocks: { n: string; t: React.ReactNode; s: string }[] = [
    { n: "54%", t: "expect AI to displace existing jobs", s: "WEF Executive Opinion Survey 2024" },
    { n: "40%", t: "of professional skills will change by 2030", s: "WEF Future of Jobs Report 2025" },
    {
      n: "Aug '26",
      t: (
        <>
          <a
            href="https://digital-strategy.ec.europa.eu/en/faqs/ai-literacy-questions-answers?utm_source=chatgpt.com"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "inherit", textDecoration: "underline" }}
          >
            EU AI Act Article 4
          </a>{" "}
          enforcement begins
        </>
      ),
      s: "European Commission",
    },
  ];
  return (
    <section id="why" className="bg-ink" style={{ padding: "56px 1.5rem", color: "var(--cream)" }}>
      <div className="mx-auto" style={{ maxWidth: 920 }}>
        <p style={{ fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(247,244,238,0.45)", marginBottom: 20 }}>
          The Real Problem
        </p>
        <h2
          className="font-display"
          style={{ fontSize: "clamp(30px, 4.4vw, 48px)", lineHeight: 1.12, letterSpacing: "-0.03em", maxWidth: 760, color: "var(--cream)" }}
        >
          Your company bought <span style={{ color: "var(--lime)" }}>AI</span>.
          <br />
          Nobody trained you to stay valuable with it.
        </h2>
        <p
          style={{
            fontSize: 16,
            fontWeight: 300,
            lineHeight: 1.6,
            color: "rgba(247,244,238,0.62)",
            maxWidth: 620,
            marginTop: 20,
          }}
        >
          AI is moving faster than people’s roles are being redesigned — creating anxiety for teams and weak ROI for employers.
        </p>

        <div
          className="grid grid-cols-1 md:grid-cols-3"
          style={{ gap: 0, marginTop: 36, borderTop: "1px solid rgba(247,244,238,0.12)" }}
        >
          {blocks.map((b, idx) => (
            <div
              key={b.n}
              style={{
                padding: "32px 28px 28px",
                borderRight: idx < blocks.length - 1 ? "1px solid rgba(247,244,238,0.12)" : "none",
                borderBottom: "1px solid rgba(247,244,238,0.12)",
              }}
            >
              <div
                className="font-display"
                style={{ fontSize: 52, lineHeight: 1, letterSpacing: "-0.03em", color: "var(--lime)" }}
              >
                {b.n}
              </div>
              <p style={{ fontSize: 14, color: "rgba(247,244,238,0.85)", lineHeight: 1.5, marginTop: 12 }}>
                {b.t}
              </p>
              <p style={{ fontSize: 11, color: "rgba(247,244,238,0.38)", marginTop: 6, fontStyle: "italic" }}>
                {b.s}
              </p>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 32, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 18 }}>
          <button
            onClick={() => navigate("/assess")}
            className="btn-base rounded-full"
            style={{
              padding: "14px 28px",
              fontSize: 14,
              fontWeight: 500,
              background: "var(--lime)",
              color: "#1a2900",
              border: "none",
              cursor: "pointer",
              transition: "transform 200ms ease, box-shadow 200ms ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-1px)";
              e.currentTarget.style.boxShadow = "0 8px 28px rgba(200,245,59,0.28)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "";
              e.currentTarget.style.boxShadow = "";
            }}
          >
            Map Your Human Edge →
          </button>
        </div>

      </div>
    </section>
  );
};

const HowItWorks = () => {
  const steps = [
    { n: "01", t: "Tell us your exact role and level", b: "Not just \"Finance\" — we need to know if you're an FP&A analyst or a CFO. The answer changes completely." },
    { n: "02", t: "Seven questions about how you actually work", b: "No theory. We're asking about your real week." },
    { n: "03", t: "Your role-specific report", b: "Your report maps exactly what AI can handle in your role, what you get back, and what to do first." },
  ];
  return (
    <section id="how" className="grain bg-cream" style={{ padding: "72px 1.5rem" }}>
      <div className="mx-auto" style={{ maxWidth: 720 }}>
        <p className="text-muted-warm" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10 }}>
          THE PLAN
        </p>
        <h2 style={{ fontSize: "clamp(28px, 4vw, 38px)", marginBottom: 8 }}>Three steps to actual fluency.</h2>
        <p className="text-muted-warm" style={{ fontSize: 15, fontWeight: 300, maxWidth: 440, marginBottom: 36 }}>
          A consulting-led process built around how your team actually works.
        </p>
        <div
          className="grid grid-cols-1 md:grid-cols-3 overflow-hidden"
          style={{ gap: 1, background: "var(--warm-border)", borderRadius: 18 }}
        >
          {steps.map((s) => (
            <div key={s.n} className="bg-cream md:bg-cream" style={{ padding: "28px 22px", background: "var(--cream)" }}>
              <div className="font-display" style={{ fontSize: 40, color: "rgba(26,24,20,0.10)", lineHeight: 1, marginBottom: 16 }}>
                {s.n}
              </div>
              <div className="text-ink" style={{ fontSize: 14, fontWeight: 500 }}>{s.t}</div>
              <p className="text-muted-warm" style={{ fontSize: 13, fontWeight: 300, lineHeight: 1.55, marginTop: 6 }}>{s.b}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Roles = () => {
  const [active, setActive] = useState<string[]>(["finance", "legal"]);
  const toggle = (k: string) =>
    setActive((prev) => (prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]));
  const activeRoles = ROLES.filter((r) => active.includes(r.key));

  return (
    <section id="roles" className="grain bg-cream" style={{ padding: "0 1.5rem 72px" }}>
      <div className="mx-auto" style={{ maxWidth: 720 }}>
        <p className="text-muted-warm" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10 }}>
          WHO IT'S FOR
        </p>
        <h2 style={{ fontSize: "clamp(28px, 4vw, 38px)", marginBottom: 8 }}>
          Built for the people who <em>do</em> the work.
        </h2>
        <p className="text-muted-warm" style={{ fontSize: 15, fontWeight: 300, maxWidth: 460 }}>
          Not your engineers. The finance teams, lawyers, marketers, and ops leads who run your business.
        </p>

        <div className="flex flex-wrap" style={{ gap: 8, marginTop: 24 }}>
          {ROLES.map((r) => {
            const isActive = active.includes(r.key);
            return (
              <button
                key={r.key}
                onClick={() => toggle(r.key)}
                className="btn-base rounded-full"
                style={{
                  background: isActive ? "var(--ink)" : "var(--warm-mid)",
                  color: isActive ? "var(--cream)" : "var(--muted-color)",
                  border: `1px solid ${isActive ? "var(--ink)" : "transparent"}`,
                  padding: "9px 18px",
                  fontSize: 13,
                }}
              >
                {r.label}
              </button>
            );
          })}
        </div>

        {activeRoles.length > 0 && (
          <div className="space-y-2" style={{ marginTop: 16 }}>
            {activeRoles.map((r) => (
              <div
                key={r.key}
                style={{
                  padding: "16px 20px",
                  background: "var(--warm-mid)",
                  borderRadius: 12,
                  fontSize: 14,
                  color: "var(--ink)",
                  lineHeight: 1.6,
                  minHeight: 54,
                }}
              >
                <strong style={{ fontWeight: 500 }}>{r.label}:</strong> {r.copy}
              </div>
            ))}
          </div>
        )}

        <p className="text-muted-warm" style={{ fontSize: 12, marginTop: 14 }}>
          Each role gets its own playbook.
        </p>
      </div>
    </section>
  );
};

const Proof = () => (
  <section style={{ background: "var(--warm-mid)", padding: "56px 1.5rem" }}>
    <div className="mx-auto" style={{ maxWidth: 720 }}>
      <p className="text-muted-warm" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em" }}>
        WHAT TEAMS SAY
      </p>
      <div
        className="bg-cream"
        style={{ borderRadius: 18, padding: "28px 24px", maxWidth: 560, marginTop: 16 }}
      >
        <p
          className="font-display text-ink"
          style={{ fontStyle: "italic", fontSize: 19, lineHeight: 1.5, letterSpacing: "-0.01em", marginBottom: 16 }}
        >
          "We had Copilot for six months, none of us were using it due to data privacy concerns until now. After we were trained on how to use it ethically, adhering to our privacy policy."
        </p>
        <p className="text-muted-warm" style={{ fontSize: 12 }}>
          Head of Operations · Financial services firm, Geneva
        </p>
      </div>
    </div>
  </section>
);

const UrgencyStrip = () => (
  <div
    className="mx-auto flex"
    style={{
      maxWidth: 720,
      background: "#FFFBEB",
      border: "1px solid #E8C43A",
      borderRadius: 14,
      padding: "18px 22px",
      gap: 14,
      margin: "56px 1.5rem 72px",
      marginLeft: "auto",
      marginRight: "auto",
      alignItems: "flex-start",
    }}
  >
    <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#D4A017", marginTop: 4, flexShrink: 0, display: "inline-block" }} />
    <div style={{ fontSize: 13, lineHeight: 1.65, color: "#5C4400" }}>
      <p style={{ marginBottom: 8 }}>
        <strong style={{ fontWeight: 500, color: "#3A2B00" }}>August 2026:</strong> EU AI Act Article 4 mandates AI literacy for all staff at organisations deploying AI systems. Switzerland-based firms supplying EU clients fall within scope. Non-compliance carries both operational risk and reputational exposure.
      </p>
      <p>
        <strong style={{ fontWeight: 500, color: "#3A2B00" }}>The audit is free. The gap is not optional.</strong>
      </p>
    </div>
  </div>
);

const Pricing = () => {
  const navigate = useNavigate();
  return (
    <section id="pricing" className="grain bg-cream" style={{ padding: "72px 1.5rem" }}>
      <div className="mx-auto" style={{ maxWidth: 720 }}>
        <p className="text-muted-warm" style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10 }}>
          PRICING
        </p>
        <h2 style={{ fontSize: "clamp(28px, 4vw, 38px)", marginBottom: 8 }}>Start with the audit. Decide from there.</h2>

        <div
          className="grid grid-cols-1 md:grid-cols-2"
          style={{ gap: 14, marginTop: 32, maxWidth: 580 }}
        >
          {/* Free */}
          <div
            className="bg-cream"
            style={{ border: "1.5px solid var(--warm-border)", borderRadius: 18, padding: "28px 24px" }}
          >
            <div className="text-muted-warm" style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>FREE</div>
            <div className="text-ink" style={{ fontSize: 14, fontWeight: 500 }}>AI Readiness Audit</div>
            <div className="font-display text-ink" style={{ fontSize: 34, lineHeight: 1, marginTop: 6 }}>£0</div>
            <div className="text-muted-warm" style={{ fontSize: 11, marginTop: 2 }}>no credit card required</div>
            <hr style={{ border: 0, borderTop: "1px solid var(--warm-border)", margin: "16px 0" }} />
            <p className="text-muted-warm" style={{ fontSize: 13, fontWeight: 300, lineHeight: 1.55 }}>
              5-minutes workflow diagnostic. Gap identification per role. Written summary delivered within 48 hours.
            </p>
            <button
              onClick={() => navigate("/assess")}
              className="btn-base bg-ink text-cream rounded-full mt-4"
              style={{ padding: "10px 20px", fontSize: 13, fontWeight: 500, marginTop: 16 }}
            >
              Start the audit →
            </button>
          </div>

          {/* Featured */}
          <div
            style={{ border: "1.5px solid var(--lime-dark)", borderRadius: 18, padding: "28px 24px", background: "#F5FDE3" }}
          >
            <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8, color: "var(--lime-dark)" }}>
              MOST REQUESTED
            </div>
            <div className="text-ink" style={{ fontSize: 14, fontWeight: 500 }}>Team Activation</div>
            <div className="font-display text-ink" style={{ fontSize: 34, lineHeight: 1, marginTop: 6 }}>Custom</div>
            <div className="text-muted-warm" style={{ fontSize: 11, marginTop: 2 }}>per team · per quarter</div>
            <hr style={{ border: 0, borderTop: "1px solid var(--warm-border)", margin: "16px 0" }} />
            <p className="text-muted-warm" style={{ fontSize: 13, fontWeight: 300, lineHeight: 1.55 }}>
              Full gap report + role-specific playbooks + 2-day activation workshop + 30-day reinforcement check-in.
            </p>
            <a
              href="#start"
              className="btn-base inline-block rounded-full mt-4"
              style={{ padding: "10px 20px", fontSize: 13, fontWeight: 500, marginTop: 16, background: "var(--ink)", color: "var(--cream)" }}
            >
              Get in touch →
            </a>
          </div>
        </div>

        <p className="text-muted-warm" style={{ fontSize: 12, marginTop: 16 }}>
          Enterprise contracts and multi-team rollouts available. Get in touch.
        </p>
      </div>
    </section>
  );
};

const FinalCTA = () => {
  const navigate = useNavigate();
  return (
    <section id="start" className="bg-ink" style={{ padding: "80px 1.5rem", color: "var(--cream)" }}>
      <div className="mx-auto" style={{ maxWidth: 720 }}>
        <h2
          style={{ fontSize: "clamp(30px, 5vw, 46px)", lineHeight: 1.08, maxWidth: 400, color: "var(--cream)" }}
        >
          Your team is using AI.
          <br />
          <em style={{ color: "var(--lime)", fontStyle: "italic" }}>Wrong.</em>
        </h2>
        <p
          style={{ fontSize: 15, fontWeight: 300, color: "rgba(247,244,238,0.60)", margin: "14px 0 32px", maxWidth: 320 }}
        >
          Find out exactly where — in 48 hours, for free.
        </p>
        <button
          onClick={() => navigate("/assess")}
          className="btn-base rounded-full"
          style={{ background: "var(--lime)", color: "#1a2900", padding: "15px 32px", fontSize: 15, fontWeight: 500, letterSpacing: "-0.01em" }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "#d4f54a")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "var(--lime)")}
        >
          Get the free audit →
        </button>
        <p style={{ fontSize: 12, color: "rgba(247,244,238,0.40)", marginTop: 16 }}>
          No tools to buy. No SaaS subscription. Just the diagnostic.
        </p>
      </div>
    </section>
  );
};

const Footer = () => (
  <footer
    className="bg-ink flex flex-wrap items-center justify-between"
    style={{ borderTop: "1px solid rgba(247,244,238,0.08)", padding: "24px 1.5rem", gap: 8 }}
  >
    <span className="font-display" style={{ fontSize: 19, color: "var(--cream)" }}>Traidupp</span>
    <span style={{ fontSize: 12, color: "rgba(247,244,238,0.45)" }}>
      We don't work for any AI company. We tell you what's actually worth your time.
    </span>
    <span style={{ fontSize: 12, color: "rgba(247,244,238,0.30)" }}>© 2026 Traidupp</span>
  </footer>
);

const Index = () => {
  return (
    <div className="min-h-screen bg-cream">
      <Nav />
      <div style={{ height: 56 }} />
      <Hero />
      <VillainStrip />
      <HowItWorks />
      <Roles />
      <Proof />
      <UrgencyStrip />
      <Pricing />
      <FinalCTA />
      <Footer />
    </div>
  );
};

export default Index;
