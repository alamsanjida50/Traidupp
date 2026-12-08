import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import WorkshopSignupModal from "@/components/WorkshopSignupModal";
import workshopPoster from "@/assets/workshop-poster.jpg.asset.json";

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

const Section = ({
  children,
  style,
  center = false,
}: {
  children: React.ReactNode;
  style?: React.CSSProperties;
  center?: boolean;
}) => (
  <section style={{ padding: "0 1.5rem", ...style }}>
    <div
      className="mx-auto"
      style={{ maxWidth: 680, textAlign: center ? "center" : "left" }}
    >
      {children}
    </div>
  </section>
);

const BookButton = ({
  onClick,
  large = false,
}: {
  onClick: () => void;
  large?: boolean;
}) => (
  <button
    onClick={onClick}
    className="btn-base bg-ink text-cream rounded-full"
    style={{
      padding: large ? "16px 40px" : "12px 24px",
      fontSize: 14,
      fontWeight: 500,
    }}
  >
    Book your place →
  </button>
);

const paraStyle: React.CSSProperties = {
  fontSize: 15,
  lineHeight: 1.55,
  marginBottom: 10,
};

const monoStyle: React.CSSProperties = {
  fontFamily:
    '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  fontSize: 12,
};

const WorkshopChiefOfStaff = () => {
  const [signupOpen, setSignupOpen] = useState(false);
  const navigate = useNavigate();
  const goToBooking = () => navigate("/workshop/ai-chief-of-staff/book");

  return (
    <div className="min-h-screen bg-cream text-ink">
      <WorkshopSignupModal open={signupOpen} onClose={() => setSignupOpen(false)} />
      <Nav />
      <main style={{ paddingTop: 56 }}>
        {/* HERO */}
        <Section style={{ paddingTop: 24, paddingBottom: 0 }}>
          <p
            className="text-ink"
            style={{
              fontSize: 11,
              letterSpacing: "3px",
              fontWeight: 400,
              opacity: 0.5,
              textTransform: "uppercase",
              marginBottom: 8,
            }}
          >
            Workshop · Geneva
          </p>
          <hr
            style={{
              border: 0,
              borderTop: "1px solid var(--warm-border)",
              marginBottom: 12,
            }}
          />
          <h1
            className="font-display"
            style={{
              fontSize: "clamp(28px, 4vw, 40px)",
              lineHeight: 1.05,
              marginBottom: 6,
            }}
          >
            Build Your Personal AI Chief of Staff in One Day
          </h1>
          <p className="text-muted-warm" style={{ fontSize: 15, lineHeight: 1.4, marginBottom: 12 }}>
            Saturday, July 11th, 2026 · Geneva, Switzerland
          </p>
          <BookButton onClick={goToBooking} />
          <p
            className="text-ink"
            style={{ fontSize: 12, opacity: 0.55, marginTop: 8 }}
          >
            30 seats · Early bird CHF 800
          </p>
        </Section>


        {/* BODY */}
        <Section style={{ paddingTop: 12, paddingBottom: 12 }}>

          <p className="text-muted-warm" style={paraStyle}>
            Most professionals use AI tools like ChatGPT or Claude. But only a few use them as real productivity systems.
          </p>
          <p className="text-muted-warm" style={paraStyle}>
            On Saturday, July 11th, 2026 in Geneva, we are hosting a hands-on Claude workshop:
          </p>
          <p className="text-muted-warm" style={{ ...paraStyle, marginBottom: 6 }}>
            <strong>Build Your Personal AI Chief of Staff in One Day</strong>
          </p>
          <p className="text-muted-warm" style={paraStyle}>
            In one day, you will build at least one Claude-powered agent designed around your own workflow — for example for meeting preparation, client follow-ups, document review, research, planning, or recurring admin tasks.
          </p>
          <p className="text-muted-warm" style={{ ...paraStyle, marginBottom: 0 }}>
            This is not a lecture. It is an implementation workshop.
          </p>
        </Section>

        {/* YOU WILL LEAVE WITH */}
        <Section style={{ paddingTop: 12, paddingBottom: 12 }}>
          <h2 className="font-display" style={{ fontSize: 22, marginBottom: 10 }}>
            You will leave with
          </h2>
          <ul
            className="text-muted-warm"
            style={{
              fontSize: 14,
              lineHeight: 1.5,
              borderLeft: "2px solid #2a2820",
              paddingLeft: 16,
              listStyle: "none",
              margin: 0,
            }}
          >
            <li style={{ marginBottom: 6 }}>One working AI-assisted workflow</li>
            <li style={{ marginBottom: 6 }}>Reusable templates</li>
            <li style={{ marginBottom: 6 }}>A prompt and workflow library</li>
            <li style={{ marginBottom: 6 }}>A testing checklist</li>
            <li style={{ marginBottom: 6 }}>A "build more agents" playbook</li>
            <li>Peer feedback in a small group of five</li>
          </ul>
        </Section>

        {/* NO CODING */}
        <Section style={{ paddingTop: 8, paddingBottom: 8 }}>

          <p className="text-muted-warm" style={paraStyle}>
            No coding required.
          </p>
          <p className="text-muted-warm" style={{ ...paraStyle, marginBottom: 0 }}>
            You should already be comfortable using AI at a basic level.
          </p>
        </Section>

        {/* POSTER */}
        <Section style={{ paddingTop: 12, paddingBottom: 12 }}>
          <img
            src={workshopPoster.url}
            alt="Hands-on Claude Workshop — Build Your Personal AI Chief of Staff in One Day, Geneva, Saturday 11th July 2026"
            loading="lazy"
            style={{
              display: "block",
              width: "100%",
              height: "auto",
              maxWidth: 640,
              margin: "0 auto",
              border: "1px solid var(--warm-border)",
            }}
          />
        </Section>

        {/* LOGISTICS BLOCK */}
        <Section style={{ paddingTop: 8, paddingBottom: 8 }}>


          <div style={{ background: "#F0EBE3", padding: 20 }}>
            <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
              <li style={{ marginBottom: 8, ...monoStyle }}>
                <span style={{ opacity: 0.6 }}>DATE</span>
                <span style={{ marginLeft: 16 }}>Saturday, July 11th, 2026</span>
              </li>
              <li style={{ marginBottom: 8, ...monoStyle }}>
                <span style={{ opacity: 0.6 }}>TIME</span>
                <span style={{ marginLeft: 16 }}>
                  10:00–17:00, networking, lunch and coffee breaks included
                </span>
              </li>
              <li style={{ marginBottom: 8, ...monoStyle }}>
                <span style={{ opacity: 0.6 }}>LOCATION</span>
                <span style={{ marginLeft: 16 }}>Geneva, Switzerland</span>
              </li>
              <li style={{ marginBottom: 8, ...monoStyle }}>
                <span style={{ opacity: 0.6 }}>LANGUAGE</span>
                <span style={{ marginLeft: 16 }}>English</span>
              </li>
              <li style={monoStyle}>
                <span style={{ opacity: 0.6 }}>EARLY BIRD</span>
                <span style={{ marginLeft: 16 }}>
                  CHF 800 · Regular price CHF 1500
                </span>
              </li>
            </ul>
          </div>
        </Section>

        {/* SCARCITY */}
        <Section>
          <hr
            style={{
              border: 0,
              borderTop: "1px solid var(--warm-border)",
              marginTop: 6,
              marginBottom: 0,
            }}
          />
          <p
            className="text-ink"
            style={{
              fontSize: 16,
              fontWeight: 600,
              marginTop: 6,
              marginBottom: 4,
            }}
          >
            Seats are limited.
          </p>
        </Section>




        {/* CLOSING CTA */}
        <Section style={{ paddingTop: 4, paddingBottom: 24 }} center>
          <hr
            style={{
              border: 0,
              borderTop: "1px solid var(--warm-border)",
              marginBottom: 6,
            }}
          />
          <h2 className="font-display" style={{ fontSize: 20, marginBottom: 10 }}>
            Reserve your seat
          </h2>
          <BookButton onClick={goToBooking} large />
          <p
            className="text-ink"
            style={{ fontSize: 12, opacity: 0.55, marginTop: 10 }}
          >
            30 seats for this workshop. Book now for early bird discount.
          </p>
        </Section>


      </main>
    </div>
  );
};

export default WorkshopChiefOfStaff;
