import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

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
        background: scrolled ? "rgba(250,248,244,0.90)" : "rgba(250,248,244,0.94)",
        backdropFilter: scrolled ? "blur(14px)" : "none",
        borderColor: "#DDD9D1",
        color: "#1C1A17",
      }}
    >
      <a href="/" className="font-display" style={{ fontSize: 21, color: "#1C1A17" }}>Traidupp</a>
      <div className="flex items-center gap-5">
        <a href="/workshop" className="transition-colors" style={{ fontSize: 13, color: "#1C1A17" }}>
          Workshop
        </a>
        <a href="/veeya" className="transition-colors" style={{ fontSize: 13, color: "#C97B3A", fontWeight: 500 }}>
          Expert Playbooks
        </a>
        <button
          onClick={() => navigate("/assess")}
          className="btn-base rounded-full"
          style={{ padding: "8px 18px", fontSize: 13, fontWeight: 500, background: "#1C1A17", color: "#FAF8F4" }}
        >
          Get the audit →
        </button>
      </div>
    </nav>
  );
};

const playbooks = [
  {
    slug: "founder-brand",
    kicker: "Veeya.ai — Founder Brand Playbook",
    title: "Everything you need to create a successful personal (founder) brand.",
    summary:
      "Built for founders and independent consultants whose expertise is the product — and who want to become a thought leader in their field without reinventing the wheel.",
  },
];

const Veeya = () => {
  return (
    <div className="min-h-screen" style={{ background: "#FAF8F4", color: "#1C1A17" }}>
      <Nav />
      <main style={{ paddingTop: 56 }}>
        <section style={{ padding: "88px 1.5rem 72px" }}>
          <div className="mx-auto" style={{ maxWidth: 720 }}>
            <span
              className="fade-up inline-flex items-center"
              style={{
                background: "#FBF1E6",
                color: "#C97B3A",
                fontSize: 11,
                fontWeight: 500,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                padding: "5px 12px",
                borderRadius: 999,
                border: "1px solid #E8C9A0",
                marginBottom: 24,
              }}
            >
              Expert Playbooks
            </span>
            <h1 className="fade-up font-display" style={{ fontSize: "clamp(40px, 6vw, 64px)", lineHeight: 1.05, marginBottom: 20, letterSpacing: "-0.5px" }}>
              Playbooks from people <em style={{ fontStyle: "italic", color: "#C97B3A" }}>who've done it.</em>
            </h1>
            <div style={{ marginBottom: 40 }} />

            <div className="flex flex-col gap-4">
              {playbooks.map((p) => (
                <Link
                  key={p.slug}
                  to={`/veeya/${p.slug}`}
                  className="fade-up block group"
                  style={{
                    border: "1px solid #DDD9D1",
                    borderRadius: 14,
                    padding: "32px",
                    background: "#F2EFE9",
                    textDecoration: "none",
                    color: "inherit",
                    transition: "border-color 0.15s, background 0.15s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "#C97B3A";
                    e.currentTarget.style.background = "#EAE6DF";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "#DDD9D1";
                    e.currentTarget.style.background = "#F2EFE9";
                  }}
                >
                  <div
                    style={{ fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 12, color: "#C97B3A", fontWeight: 500 }}
                  >
                    {p.kicker}
                  </div>
                  <div className="font-display flex items-start justify-between gap-6" style={{ fontSize: 28, lineHeight: 1.15, marginBottom: 12, letterSpacing: "-0.3px" }}>
                    <span>{p.title}</span>
                    <span style={{ fontSize: 22, color: "#C97B3A" }} className="transition-transform group-hover:translate-x-1">→</span>
                  </div>
                  <p style={{ fontSize: 15, lineHeight: 1.7, color: "#6B6760", fontWeight: 300 }}>
                    {p.summary}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Veeya;
