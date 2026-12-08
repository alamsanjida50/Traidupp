import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

type WaitlistFormProps = { slug: string; onSuccess?: () => void };
const WaitlistForm = ({ slug, onSuccess }: WaitlistFormProps) => {
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !email.trim()) {
      setError("Please fill in both fields.");
      setStatus("error");
      return;
    }
    setStatus("loading");
    setError("");
    const { error: insertErr } = await supabase
      .from("waitlist_signups")
      .insert({ slug, first_name: firstName.trim(), email: email.trim() });
    if (insertErr) {
      setError("Something went wrong. Please try again.");
      setStatus("error");
      return;
    }
    // Owner notification — DB trigger handles sheet sync + welcome email.
    supabase.functions
      .invoke("notify-waitlist-signup", {
        body: { slug, email: email.trim() },
      })
      .catch((err) => console.warn("waitlist email failed", err));
    setStatus("success");
    setFirstName("");
    setEmail("");
    if (onSuccess) {
      setTimeout(() => onSuccess(), 900);
    }
  };

  if (status === "success") {
    return (
      <div style={{ padding: "18px 16px", border: "1px solid #C46D2A", borderRadius: 8, background: "#FEF0E3", color: "#994E16", fontSize: 14, lineHeight: 1.6 }}>
        You're on the list. We'll be in touch soon.
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit}>
      <div style={{ display: "flex", gap: 12, marginBottom: 14 }}>
        <input
          type="text"
          placeholder="First name"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          maxLength={80}
          required
          style={{ flex: 1, padding: "12px 14px", border: "1px solid #DDD9D1", borderRadius: 8, fontSize: 14, color: "#1C1A17", background: "#FAF8F4", outline: "none", fontFamily: "'DM Sans', system-ui, sans-serif" }}
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          maxLength={200}
          required
          style={{ flex: 1, padding: "12px 14px", border: "1px solid #DDD9D1", borderRadius: 8, fontSize: 14, color: "#1C1A17", background: "#FAF8F4", outline: "none", fontFamily: "'DM Sans', system-ui, sans-serif" }}
        />
      </div>
      <button
        type="submit"
        disabled={status === "loading"}
        className="btn-base"
        style={{ width: "100%", padding: "14px 0", borderRadius: 8, background: "#C46D2A", color: "#FFF3E6", fontSize: 15, fontWeight: 500, border: "none", cursor: status === "loading" ? "not-allowed" : "pointer", opacity: status === "loading" ? 0.7 : 1, fontFamily: "'DM Sans', system-ui, sans-serif", marginBottom: 12 }}
      >
        {status === "loading" ? "Joining…" : "Join the waitlist →"}
      </button>
      {status === "error" && (
        <p style={{ fontSize: 12, color: "#B0341F", marginBottom: 10 }}>{error}</p>
      )}
    </form>
  );
};
import sanjidaPhoto from "@/assets/sanjida-alam.jpeg";
import brollImg1 from "@/assets/broll-1.jpg.asset.json";
import brollImg2 from "@/assets/broll-2.jpg.asset.json";
import brollImg3 from "@/assets/broll-3.jpg.asset.json";
import brollImg4 from "@/assets/broll-4.jpg.asset.json";
import brollImg5 from "@/assets/broll-5.jpg.asset.json";
import brollImg6 from "@/assets/broll-6.jpg.asset.json";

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
      }}
    >
      <a href="/" className="font-display" style={{ fontSize: 21, color: "#1C1A17" }}>Traidupp</a>
      <div className="flex items-center gap-5">
        <a href="/workshop" style={{ fontSize: 13, color: "#1C1A17" }}>Workshop</a>
        <a href="/veeya" style={{ fontSize: 13, color: "#C97B3A", fontWeight: 500 }}>Expert Playbooks</a>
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

const H2 = ({ children }: { children: React.ReactNode }) => (
  <h2 className="font-display" style={{ fontSize: 34, lineHeight: 1.15, marginTop: 56, marginBottom: 18, letterSpacing: "-0.3px", color: "#1C1A17" }}>
    {children}
  </h2>
);

const P = ({ children }: { children: React.ReactNode }) => (
  <p style={{ fontSize: 16, lineHeight: 1.8, marginBottom: 16, color: "#6B6760", fontWeight: 300 }}>
    {children}
  </p>
);

const VeeyaFounderBrand = () => {
  const { slug = "founder-brand" } = useParams();
  const channelRef = useRef<HTMLDivElement | null>(null);
  const [showModal, setShowModal] = useState(false);
  const hasShownRef = useRef(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const key = `playbook_visit_logged_${slug}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    supabase
      .from("playbook_visits")
      .insert({ slug, user_agent: navigator.userAgent, referrer: document.referrer || null })
      .then(() => {});
  }, [slug]);


  useEffect(() => {
    if (!channelRef.current) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && !hasShownRef.current) {
            hasShownRef.current = true;
            setShowModal(true);
            obs.disconnect();
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -20% 0px" }
    );
    obs.observe(channelRef.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!showModal) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setShowModal(false);
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [showModal]);


  return (
    <div className="min-h-screen" style={{ background: "#FAF8F4", color: "#1C1A17" }}>
      <Nav />
      <main style={{ paddingTop: 56 }}>
        <article style={{ padding: "88px 1.5rem 120px" }}>
          <div className="mx-auto" style={{ maxWidth: 720 }}>
            <Link
              to="/veeya"
              className="inline-block"
              style={{ fontSize: 13, letterSpacing: "0.04em", marginBottom: 24, textDecoration: "none", color: "#6B6760" }}
            >
              ← All playbooks
            </Link>

            <div
              style={{ fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 16, color: "#C97B3A", fontWeight: 500 }}
            >
              Veeya.ai — Founder Brand Playbook
            </div>

            <h1 className="font-display" style={{ fontSize: "clamp(36px, 5.5vw, 52px)", lineHeight: 1.08, marginBottom: 32, letterSpacing: "-0.5px" }}>
              Everything you need to create a successful <em style={{ fontStyle: "italic", color: "#C97B3A" }}>personal (founder)</em> brand.
            </h1>

            <div
              style={{
                display: "flex",
                gap: 20,
                alignItems: "flex-start",
                padding: "24px 28px",
                border: "1px solid #DDD9D1",
                borderRadius: 12,
                background: "#FFFFFF",
                marginBottom: 32,
              }}
            >
              <img
                src={sanjidaPhoto}
                alt="Sanjida Alam"
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: "50%",
                  objectFit: "cover",
                  flexShrink: 0,
                }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 600, color: "#1C1A17", marginBottom: 8 }}>
                  Sanjida Alam
                </div>
                <p style={{ fontSize: 15, lineHeight: 1.75, color: "#6B6760", fontWeight: 300, margin: "0 0 14px" }}>
                  I've spent last 10 years building businesses and relentlessly hustled with three demanding jobs at once. But it wasn't until I started showing up on social media that the right people finally noticed - customers, investors and partners.
                </p>
                <p style={{ fontSize: 15, lineHeight: 1.75, color: "#6B6760", fontWeight: 300, margin: "0 0 14px" }}>
                  So now I'm building a personal brand. Talking about my favourite topics all day long, turning original thinking into content. Whatever I build next, I'll be building it alongside you.
                </p>
                <p style={{ fontSize: 15, lineHeight: 1.75, color: "#6B6760", fontWeight: 300, margin: 0 }}>
                  This is the playbook behind the lessons, the systems, and the patterns I've studied in the most effective creators doing this well. Built for founders and independent consultants whose expertise is the product — and who want to become a thought leader in their field without burning out in the process.
                </p>
              </div>
            </div>

            {(() => {
              const imgs = [
                { src: brollImg1.url, alt: "B-roll 1" },
                { src: brollImg2.url, alt: "B-roll 2" },
                { src: brollImg3.url, alt: "B-roll 3" },
                { src: brollImg4.url, alt: "B-roll 4" },
                { src: brollImg5.url, alt: "B-roll 5" },
                { src: brollImg6.url, alt: "B-roll 6" },
              ];
              const all = [...imgs, ...imgs];
              return (
                <div className="broll-strip" aria-label="B-roll image strip">
                  <div className="broll-track">
                    {all.map((t, i) => (
                      <div className="broll-thumb" key={i}>
                        <img src={t.src} alt={t.alt} loading="lazy" />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            <H2>Why personal brand matters</H2>
            <P>
              We are living through the biggest levelling of the playing field in history — and it is not working in your favour if nobody knows you exist.
            </P>
            <P>
              92% of consumers trust individuals over brands. Not companies, logos or perfectly crafted marketing copy. People. But only 15% of the founders and experts (like above) have clearly defined personal brand strategy.
            </P>
            <P>
              As AI accelerates everything and replicates any skills, personal brand has become the final moat. Founder-led content cuts through because it says something only that founder can say. Original thinking, perspective and consistency.
            </P>
            <div
              style={{
                background: "#FFFFFF",
                border: "1px solid #DDD9D1",
                borderRadius: 12,
                padding: "28px 32px",
                margin: "24px 0",
                color: "#6B6760",
                fontWeight: 300,
                fontSize: 17,
                lineHeight: 1.7,
              }}
            >
              <div style={{ marginBottom: 14, fontWeight: 500, color: "#1C1A17" }}>Invisibility is the hidden tax</div>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 14 }}>
                <li style={{ display: "flex", gap: 14, alignItems: "baseline" }}>
                  <span style={{ color: "#C97B3A", fontWeight: 600, fontSize: 22, lineHeight: 1, flexShrink: 0 }}>44%</span>
                  <span>of companies market value comes from the CEO's personal brand strength and reputation.</span>
                </li>
                <li style={{ display: "flex", gap: 14, alignItems: "baseline" }}>
                  <span style={{ color: "#C97B3A", fontWeight: 600, fontSize: 22, lineHeight: 1, flexShrink: 0 }}>75%</span>
                  <span>of decision makers say a piece of thought leadership content has led them to research a product or service they were not previously considering.</span>
                </li>
              </ul>
            </div>
            <p style={{ fontSize: 16, lineHeight: 1.8, marginTop: 24, marginBottom: 0, color: "#6B6760", fontWeight: 300, fontStyle: "italic" }}>
              Three years from now, someone less qualified will be in the room you deserved. Not because they outworked you. Because they were visible and you were busy.
            </p>



            <H2>Not all personal brands look the same</H2>
            <P>
              Some are hobby-driven — started for fun, grown into a full-time career. Some are corporate — executives building authority within an industry. Some are purely community-led — built around a lifestyle or a movement.
            </P>
            <P>And then there are founder and expert-led personal brands.</P>
            <P>
              These are built not just for visibility — but to validate ideas, attract investors, develop business and scale products. The content can be aggressive or passive. But it has to have depth, originality and a clear point of view. Thought leadership, not noise.
            </P>
            <P>
              This playbook is built for that format: founders and independent experts whose expertise is the product — and who are ready to stop building in the dark and start owning their narrative.
            </P>

            <H2>The starting point</H2>
            <P>Post content every day for your target audience across platforms. But before that, decide your:</P>
            <ul className="text-muted-warm" style={{ fontSize: 16, lineHeight: 1.7, marginBottom: 16, paddingLeft: 0, listStyle: "none" }}>
              <li style={{ marginBottom: 8 }}><strong className="text-ink">Purpose:</strong> validating an idea, raising funds, developing business, scaling a product.</li>
              <li style={{ marginBottom: 8 }}><strong className="text-ink">Pillars:</strong> your core expertise, your take on industry trends, your personal philosophy.</li>
              <li style={{ marginBottom: 8 }}><strong className="text-ink">Channel:</strong> LinkedIn, TikTok, YouTube, Instagram, Substack, Reddit, Discord (one or multiple).</li>
              <li style={{ marginBottom: 8 }}><strong className="text-ink">Format:</strong> problem education, founder-POV, product demo, customer painpoint (UGC), industry commentary, founder-led storytelling, investor-market narratives, short-form videos.</li>
              <li><strong className="text-ink">CTA:</strong> what is the ultimate goal (based on the purpose).</li>
            </ul>


            <H2>Your brand thesis</H2>
            <P><strong className="text-ink">For whom?</strong> The specific type of person or company you want to serve. Such as "Series A SaaS founders in regulated industries scaling from 50 to 200 employees."</P>
            <P><strong className="text-ink">With what expertise?</strong> A precise domain of knowledge you have accumulated through lived experience. Push that experience, a problem or a challenge you personally went through that is valuable for your audience. "Revenue Operations" is a domain. "How to build a RevOps function that doesn't break your sales culture during hyper-growth" is an expertise.</P>
            <P><strong className="text-ink">With what distinctive point of view?</strong> The contrarian, surprising, or uncomfortable truth you believe about your domain that most people in it either do not see or are afraid to say.</P>
            <P><strong className="text-ink">Toward what outcome?</strong> The specific transformation your audience experiences as a result of engaging with your brand. Not "they learn things." "They make fewer expensive hiring mistakes and close enterprise deals 30% faster."</P>

            <H2>The three pillars</H2>
            <P>You need to build a content universe around mainly three pillars:</P>
            <ul className="text-muted-warm" style={{ fontSize: 16, lineHeight: 1.7, marginBottom: 16, paddingLeft: 0, listStyle: "none" }}>
              <li style={{ marginBottom: 12 }}><strong className="text-ink">Core expertise.</strong> The domain you are most known for. The "what" — the hard knowledge, frameworks and analysis that demonstrate you understand your subject at depth. 60% of your content lives here.</li>
              <li style={{ marginBottom: 12 }}><strong className="text-ink">Adjacent insight.</strong> A neighbouring domain that informs your core expertise and adds surprising dimension. For a sales leader: novel ways of cold calling or emailing. The "why it works" layer — 25% of content.</li>
              <li><strong className="text-ink">Personal truth.</strong> Your lived experience, stories, failures and lessons that make you irreplaceable. No AI can generate that. Your "who" layer. 15% of content, but 80% of the trust.</li>
            </ul>

            <div ref={channelRef}><H2>Channel</H2></div>
            <P>Invisibility is the hidden tax.</P>
            <ul className="text-muted-warm" style={{ fontSize: 16, lineHeight: 1.7, marginBottom: 16, paddingLeft: 0, listStyle: "none" }}>
              <li style={{ marginBottom: 12 }}><strong className="text-ink">Tier 1 — Primary platform (daily, go all in):</strong> B2B founders and consultants: LinkedIn. Consumer-facing founders or those in creative sectors: Instagram, TikTok or X. Tech founders: GitHub discussions, Reddit, X.</li>
              <li style={{ marginBottom: 12 }}><strong className="text-ink">Tier 2 — Long-form content platform (weekly, SEO compounding):</strong> a newsletter (Substack, Beehiiv) or a podcast.</li>
              <li style={{ marginBottom: 12 }}><strong className="text-ink">Tier 3 — Credibility signal platform (monthly, curated):</strong> speaking engagements, guest articles in major publications, podcast guest appearances, awards, case studies on your website.</li>
              <li><strong className="text-ink">Tier 4 — Secondary distribution (repurpose):</strong> YouTube Shorts, TikTok, Instagram Reels. Content here should always be repurposed from Tier 1 and Tier 2 work.</li>
            </ul>

            <H2>The content pyramid</H2>

            {(() => {
              const levels = [
                {
                  n: "01",
                  title: "Your Big Piece",
                  body: "Once a week, sit down and share something you genuinely know. A story, a lesson, an opinion. Make it original and long form.",
                  eg: "e.g. a LinkedIn post, a newsletter, a video talking to camera",
                  pill: "Once a week",
                  meta: "Your main piece of work",
                  accent: "#C46D2A",
                  pillBg: "#FEF0E3",
                  pillFg: "#994E16",
                  legend: "Original",
                },
                {
                  n: "02",
                  title: "Break It Into Bites",
                  body: "Take the best bits from your long form and post them separately on other platforms. One idea per post. Recycle the same content adapted to different channels.",
                  eg: "e.g. a quote pulled out, a single tip, a one-line takeaway",
                  pill: "2–3× a week",
                  meta: "Short & punchy",
                  accent: "#A8784E",
                  pillBg: "#F5EBE0",
                  pillFg: "#7A5432",
                  legend: "Derived",
                },
                {
                  n: "03",
                  title: "Show Up Daily",
                  body: "Post something small every day. Comment or share other people's posts with your own thoughts. Ask a question or run a poll.",
                  eg: "e.g. a comment, a poll, a story, a reaction to something you read today",
                  pill: "Every day",
                  meta: "5–10 mins max",
                  accent: "#9E9183",
                  pillBg: "#F0EBE4",
                  pillFg: "#6B6058",
                  legend: "Ambient",
                },
                {
                  n: "04",
                  title: "Recycle What Works",
                  body: "When something lands well, give it a new life. Change the format — not the idea. The same thought can work as a video, a graphic, or a story. More reach, zero extra thinking.",
                  eg: "e.g. turn a post into a short video, or a video into a caption",
                  pill: "As needed",
                  meta: "Same idea, new format",
                  accent: "#C8BFB2",
                  pillBg: "#EDE9E4",
                  pillFg: "#6B6058",
                  legend: "Repurposed",
                },
              ];
              return (
                <div style={{ margin: "8px 0 32px" }}>
                  {levels.map((l, i) => (
                    <div key={l.n}>
                      <div
                        className="flex items-stretch"
                        style={{
                          border: "1px solid #E5DFD4",
                          background: "#FAF8F4",
                          borderRadius: 6,
                          overflow: "hidden",
                        }}
                      >
                        {/* Left accent bar with level number */}
                        <div
                          className="flex flex-col items-center justify-center"
                          style={{
                            background: l.accent,
                            color: "#FAF8F4",
                            padding: "16px 14px",
                            minWidth: 70,
                            fontFamily: "'IBM Plex Mono', monospace",
                          }}
                        >
                          <div style={{ fontSize: 10, letterSpacing: "0.14em", opacity: 0.85 }}>LEVEL</div>
                          <div style={{ fontSize: 24, fontWeight: 600, lineHeight: 1.1, marginTop: 2 }}>{l.n}</div>
                        </div>

                        {/* Content */}
                        <div style={{ flex: 1, padding: "18px 22px", minWidth: 0 }}>
                          <div
                            className="text-ink"
                            style={{ fontFamily: "var(--font-display)", fontSize: 20, lineHeight: 1.25, marginBottom: 6 }}
                          >
                            {l.title}
                          </div>
                          <div className="text-muted-warm" style={{ fontSize: 14, lineHeight: 1.55, marginBottom: 6 }}>
                            {l.body}
                          </div>
                          <div style={{ fontSize: 12.5, color: "#8A8378", fontStyle: "italic", lineHeight: 1.5 }}>
                            {l.eg}
                          </div>
                        </div>

                        {/* Right meta panel */}
                        <div
                          className="hidden md:flex flex-col items-end justify-center text-right"
                          style={{
                            padding: "16px 18px",
                            minWidth: 140,
                          }}
                        >
                          <span
                            style={{
                              background: l.pillBg,
                              color: l.pillFg,
                              fontFamily: "'IBM Plex Mono', monospace",
                              fontSize: 10.5,
                              letterSpacing: "0.1em",
                              textTransform: "uppercase",
                              padding: "5px 10px",
                              borderRadius: 999,
                              marginBottom: 6,
                              whiteSpace: "nowrap",
                            }}
                          >
                            {l.pill}
                          </span>
                          <span style={{ fontSize: 12, color: "#8A8378", lineHeight: 1.35 }}>
                            {l.meta}
                          </span>
                        </div>
                      </div>

                      {/* Divider with dot */}
                      {i < levels.length - 1 && (
                        <div className="flex items-center" style={{ padding: "10px 0" }}>
                          <div style={{ flex: 1, height: 1, background: "#E5DFD4" }} />
                          <div
                            style={{
                              width: 6,
                              height: 6,
                              borderRadius: "50%",
                              background: "#C8BFB2",
                              margin: "0 10px",
                            }}
                          />
                          <div style={{ flex: 1, height: 1, background: "#E5DFD4" }} />
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Legend */}
                  <div
                    className="flex flex-wrap items-center justify-center"
                    style={{
                      gap: 18,
                      marginTop: 22,
                      paddingTop: 16,
                      borderTop: "1px solid #E5DFD4",
                      fontFamily: "'IBM Plex Mono', monospace",
                      fontSize: 11,
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      color: "#6B6058",
                    }}
                  >
                    {levels.map((l) => (
                      <div key={l.legend} className="flex items-center" style={{ gap: 7 }}>
                        <span style={{ width: 10, height: 10, background: l.accent, display: "inline-block" }} />
                        <span>{l.legend}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}





            <H2>The loop. Run it every time, without exception.</H2>

            {(() => {
              const steps = [
                {
                  num: "STEP 01",
                  name: "Before",
                  accent: "#3A7D44",
                  bg: "#EDF5EF",
                  headline: "Find out what people are already angry, confused, or excited about. Then show up there.",
                  items: [
                    { bold: "Find out what's working and what's not.", rest: " Dump it and use it as your brain engine." },
                    { bold: "Scan Google, forums, real-life discussions.", rest: " What are you doing differently than others?" },
                    { bold: "Dump it all somewhere. No filter.", rest: " These are your original thinking and your content." },
                    { bold: "Post one thing on X first.", rest: " If it gets traction, go deep. If it flops, pivot." },
                    { bold: "Generate 30 ideas in one sitting.", rest: " You should never stare at a blank page again." },
                  ],
                },
                {
                  num: "STEP 02",
                  name: "During",
                  accent: "#C97B3A",
                  bg: "#FBF1E6",
                  headline: "Write like you talk. Film like you mean it. Edit like your reputation depends on it — because it does.",
                  items: [
                    { bold: "Find your identity and voice.", rest: " Do not sound like everybody else. Especially AI." },
                    { bold: "Write from your own experience", rest: ", not from what worked on someone else's page. And do not copy and paste AI." },
                    { bold: "Comment on industry trends and news.", rest: " Even if it's not directly related, if you have an opinion, share it." },
                    { bold: "Stay consistent. Drop ad-hoc posts when something real happens.", rest: " Both matter, one builds the habit, the other builds trust." },
                    { bold: "Always include a CTA.", rest: " Think about your initial purpose and get people to engage with your content. If you don't ask, you don't get. Or make sure to share it in a way that will get a lot of engagement." },
                  ],
                },
                {
                  num: "STEP 03",
                  name: "After",
                  accent: "#A0622A",
                  bg: "#FDF3E6",
                  headline: "Doomscrolling is just engagement you forgot to leave a comment on. Make it count.",
                  items: [
                    { bold: "Engage every day with other founders and industry players.", rest: " No automation for this. If you're doomscrolling anyway, make it worth your time." },
                    { bold: "Comment, share with thoughts, DM others, follow up.", rest: "" },
                    { bold: "Track what works.", rest: " Dump recommendations for new content and ideas." },
                    { bold: "Do not sleep on Stories.", rest: " Post and engage every single day (if you're on Instagram or TikTok)." },
                  ],
                },
              ];

              return (
                <div style={{ margin: "8px 0 32px" }}>
                  {steps.map((s, i) => (
                    <div key={s.num}>
                      <div
                        className="flex"
                        style={{
                          border: "1px solid #DDD9D1",
                          borderRadius: 12,
                          background: "#F2EFE9",
                          minHeight: 200,
                          overflow: "hidden",
                        }}
                      >
                        <div
                          className="flex flex-col justify-center items-center text-center"
                          style={{
                            background: s.bg,
                            padding: "28px 18px",
                            width: 140,
                            flexShrink: 0,
                            borderRight: "1px solid #DDD9D1",
                          }}
                        >
                          <div
                            style={{
                              fontFamily: "'IBM Plex Mono', monospace",
                              fontSize: 10,
                              letterSpacing: "0.18em",
                              color: s.accent,
                              opacity: 0.85,
                              marginBottom: 8,
                            }}
                          >
                            {s.num}
                          </div>
                          <div
                            className="font-display"
                            style={{ fontSize: 22, color: s.accent, lineHeight: 1.1 }}
                          >
                            {s.name}
                          </div>
                        </div>
                        <div style={{ padding: "24px 28px", flex: 1 }}>
                          <p
                            className="font-display"
                            style={{ fontSize: 18, lineHeight: 1.35, marginBottom: 16 }}
                          >
                            {s.headline}
                          </p>
                          <ul style={{ paddingLeft: 0, listStyle: "none" }}>
                            {s.items.map((it, j) => (
                              <li
                                key={j}
                                className="text-muted-warm"
                                style={{ fontSize: 14, lineHeight: 1.6, marginBottom: 8 }}
                              >
                                <strong className="text-ink">{it.bold}</strong>
                                {it.rest}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      {i < steps.length - 1 && (
                        <div
                          className="mx-auto"
                          style={{ width: 1, height: 24, background: "#DDD9D1" }}
                        />
                      )}
                    </div>
                  ))}
                </div>
              );
            })()}
            {/* ─── What's next / Waitlist ─── */}
            <div style={{ marginTop: 80, position: "relative" }}>
              {/* Divider with centred label */}
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 40 }}>
                <div style={{ flex: 1, height: 1, background: "#DDD9D1" }} />
                <span style={{ fontSize: 12, letterSpacing: "0.14em", textTransform: "uppercase", color: "#9E9183", fontWeight: 500, whiteSpace: "nowrap" }}>
                  What's next
                </span>
                <div style={{ flex: 1, height: 1, background: "#DDD9D1" }} />
              </div>

              {/* Card */}
              <div
                style={{
                  border: "1px solid #DDD9D1",
                  borderRadius: 12,
                  background: "#FFFFFF",
                  padding: "36px 32px",
                }}
              >
                {/* Early-access pill */}
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "6px 12px",
                    borderRadius: 100,
                    background: "#FEF0E3",
                    color: "#994E16",
                    fontSize: 12,
                    fontWeight: 500,
                    letterSpacing: "0.02em",
                    marginBottom: 20,
                  }}
                >
                  <span
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: "50%",
                      background: "#C46D2A",
                      display: "inline-block",
                    }}
                    className="pulse-dot"
                  />
                  Early access
                </div>

                {/* Heading */}
                <h3 className="font-display" style={{ fontSize: 28, lineHeight: 1.2, marginBottom: 14, color: "#1C1A17", letterSpacing: "-0.3px" }}>
                  This system is being <em style={{ fontStyle: "italic", color: "#C46D2A" }}>automated</em>.
                </h3>

                {/* Body */}
                <p style={{ fontSize: 15, lineHeight: 1.75, color: "#6B6760", fontWeight: 300, marginBottom: 28, maxWidth: 560 }}>
                  We're building an engine that runs this entire content pyramid for you — from your raw ideas to published, platform-ready posts. No agency. No second job. Just your voice, systematised.
                </p>

                {/* Form */}
                <WaitlistForm slug={slug} />


                {/* Trust lines */}
                <div style={{ display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#9E9183", fontWeight: 400 }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9E9183" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                    No spam. Ever.
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#9E9183", fontWeight: 400 }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9E9183" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                    Limited early access
                  </div>
                </div>
              </div>
            </div>

          </div>
        </article>
      </main>

      {showModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowModal(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(28, 26, 23, 0.55)",
            backdropFilter: "blur(4px)",
            zIndex: 100,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
            animation: "fadeUp 0.25s ease both",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "relative",
              width: "100%",
              maxWidth: 520,
              background: "#FFFFFF",
              border: "1px solid #DDD9D1",
              borderRadius: 12,
              padding: "36px 32px",
            }}
          >
            <button
              onClick={() => setShowModal(false)}
              aria-label="Close"
              style={{
                position: "absolute",
                top: 14,
                right: 14,
                width: 32,
                height: 32,
                borderRadius: "50%",
                border: "1px solid #DDD9D1",
                background: "#FAF8F4",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#6B6760",
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>

            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "6px 12px",
                borderRadius: 100,
                background: "#FEF0E3",
                color: "#994E16",
                fontSize: 12,
                fontWeight: 500,
                letterSpacing: "0.02em",
                marginBottom: 20,
              }}
            >
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#C46D2A", display: "inline-block" }} className="pulse-dot" />
              Early access
            </div>

            <h3 className="font-display" style={{ fontSize: 26, lineHeight: 1.2, marginBottom: 14, color: "#1C1A17", letterSpacing: "-0.3px" }}>
              This system is being <em style={{ fontStyle: "italic", color: "#C46D2A" }}>automated</em>.
            </h3>

            <p style={{ fontSize: 15, lineHeight: 1.75, color: "#6B6760", fontWeight: 300, marginBottom: 24 }}>
              We're building an engine that runs this entire content pyramid for you — from your raw ideas to published, platform-ready posts. No agency. No second job. Just your voice, systematised.
            </p>

            <WaitlistForm slug={slug} onSuccess={() => setShowModal(false)} />


            <div style={{ display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#9E9183", fontWeight: 400 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9E9183" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                No spam. Ever.
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#9E9183", fontWeight: 400 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9E9183" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                Limited early access
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VeeyaFounderBrand;
