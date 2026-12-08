import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import WorkshopSignupModal from "@/components/WorkshopSignupModal";

const Nav = () => {
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className="fixed top-0 inset-x-0 z-50 h-14 flex items-center justify-between px-6 border-b transition-all"
      style={{
        background: scrolled ? "rgba(247,244,238,0.90)" : "rgba(247,244,238,0.94)",
        backdropFilter: scrolled ? "blur(14px)" : "none",
        borderColor: "var(--warm-border)",
      }}
    >
      <a href="/" className="font-display text-ink" style={{ fontSize: 21 }}>Traidupp</a>
      <div className="flex items-center gap-5">
        <a href="/workshop" className="text-ink transition-colors" style={{ fontSize: 13 }}>
          Workshop
        </a>
        <a href="/veeya" className="text-ink transition-colors" style={{ fontSize: 13 }}>
          Expert Playbooks
        </a>
        <button
          onClick={() => navigate("/assess")}
          className="btn-base bg-ink text-cream rounded-full"
          style={{ padding: "8px 18px", fontSize: 13, fontWeight: 500 }}
        >
          Get the audit →
        </button>
      </div>
    </nav>
  );
};

const Section = ({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) => (
  <section style={{ padding: "32px 1.5rem", ...style }}>
    <div className="mx-auto" style={{ maxWidth: 720 }}>{children}</div>
  </section>
);

const workshops = [
  {
    title: "Build your own Chief of Staff Agents",
    summary:
      "A practical implementation workshop for teams ready to turn recurring work into reusable AI agents.",
    href: "/workshop/build-your-own-chief-of-staff-agents",
  },
];

const previousWorkshops = [
  {
    title: "Build Your Personal AI Chief of Staff in One Day",
    summary:
      "Geneva, 11 July 2026. A one-day implementation workshop for non-technical professionals.",
    href: "/workshop/ai-chief-of-staff",
  },
];

const WorkshopCard = ({ title, summary, href }: { title: string; summary: string; href: string }) => (
  <a
    key={title}
    href={href}
    className="fade-up block text-left w-full cursor-pointer"
    style={{
      border: "1px solid var(--warm-border)",
      borderRadius: 14,
      padding: "20px",
      background: "#F2EFE9",
    }}
  >
    <div className="font-display" style={{ fontSize: 24, lineHeight: 1.15, marginBottom: 6, letterSpacing: "-0.3px" }}>
      {title}
    </div>
    <p style={{ fontSize: 14, lineHeight: 1.55, color: "#6B6760", fontWeight: 300 }}>
      {summary}
    </p>
  </a>
);

const Workshop = () => {
  const navigate = useNavigate();
  const [signupOpen, setSignupOpen] = useState(true);

  return (
    <div className="min-h-screen bg-cream text-ink">
      <WorkshopSignupModal open={signupOpen} onClose={() => setSignupOpen(false)} />
      <Nav />
      <main style={{ paddingTop: 56 }}>
        <Section style={{ paddingTop: 40 }}>
          <h1 className="fade-up font-display" style={{ fontSize: "clamp(36px, 5.5vw, 56px)", lineHeight: 1.05, marginBottom: 12 }}>
            Practical training built around your role, challenges and outcomes
          </h1>
          <p className="fade-up text-muted-warm" style={{ fontSize: 17, lineHeight: 1.55, marginBottom: 18 }}>
            Your team already has the tools. Nobody showed them how to actually use them.
          </p>
          <button
            onClick={() => navigate("/assess")}
            className="btn-base bg-ink text-cream rounded-full"
            style={{ padding: "10px 20px", fontSize: 13, fontWeight: 500 }}
          >
            Start with a role audit →
          </button>
        </Section>

        <Section>
          <h2 className="font-display" style={{ fontSize: 26, marginBottom: 14 }}>Available workshops</h2>
          <div className="flex flex-col gap-3">
            {workshops.map((w) => (
              <WorkshopCard key={w.title} {...w} />
            ))}
          </div>
        </Section>

        <Section>
          <h2 className="font-display" style={{ fontSize: 22, marginBottom: 14, opacity: 0.7 }}>Previous workshops</h2>
          <div className="flex flex-col gap-3">
            {previousWorkshops.map((w) => (
              <WorkshopCard key={w.title} {...w} />
            ))}
          </div>
        </Section>


        <Section style={{ paddingTop: 16, paddingBottom: 48 }}>
          <div className="border-t pt-5" style={{ borderColor: "var(--warm-border)" }}>
            <h2 className="font-display" style={{ fontSize: 24, marginBottom: 6 }}>Want to see what your team would get?</h2>
            <p className="text-muted-warm" style={{ fontSize: 14, marginBottom: 14 }}>
              Run the four-minute role audit first.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => navigate("/assess")}
                className="btn-base bg-ink text-cream rounded-full"
                style={{ padding: "10px 20px", fontSize: 13, fontWeight: 500 }}
              >
                Take the audit →
              </button>
              <a
                href="mailto:traidupp@gmail.com?subject=Workshop%20enquiry"
                className="btn-base rounded-full inline-flex items-center"
                style={{ padding: "10px 20px", fontSize: 13, fontWeight: 500, border: "1px solid var(--ink)", color: "var(--ink)" }}
              >
                Email us about a workshop
              </a>
            </div>
          </div>
        </Section>
      </main>
    </div>
  );
};

export default Workshop;
