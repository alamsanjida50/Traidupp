import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { getStripe, getStripeEnvironment } from "@/lib/stripe";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";

const PRICE_CHF = 85;
const BUNDLE_CHF = 300;
const BUNDLE_PRICE_ID = "workshop_cos_agents_bundle_5";

type Session = {
  id: string;
  priceId: string;
  number: number;
  date: string;
  title: string;
  oneLiner: string;
  body: string;
  leaveWith: string[];
  who: string;
  prereq?: string;
};

const SESSIONS: Session[] = [
  {
    id: "s1",
    priceId: "workshop_cos_agents_s1",
    number: 1,
    date: "Sunday, 11 October 2026",
    title: "Stop Drowning in Your Inbox",
    oneLiner:
      "Email triage and task prioritisation — connects your inbox and calendar, sorts what's urgent, drafts the replies.",
    body:
      "It's time to let AI do more for you. Spend 3 hours on a Sunday building your own agent to manage your email, Slack messages and calendar. You'll connect your inbox, calendar and Slack to Claude and build an agent that organises your overwhelmed inbox, reads your email, ranks it by what actually matters, and drafts the replies — so all you do is hit approve, saving you hours.",
    leaveWith: [
      "A working agent reading and ranking your inbox by priority",
      "Draft replies waiting for you to edit and approve",
      "Additional skills and top Claude tips on token maxing",
    ],
    who:
      "Anybody drowning in emails and messages who wishes they could just hire an assistant. This is the time to build your own.",
  },
  {
    id: "s2",
    priceId: "workshop_cos_agents_s2",
    number: 2,
    date: "Sunday, 18 October 2026",
    title: "Widen Your Reach",
    oneLiner:
      "An agent that scouts events across your industry and city, and tells you why to go and who to meet.",
    body:
      "You want to stay ahead of your networking game, but manually scanning and signing up to events every week kills time and energy. Build an agent that scans your industry and city for events worth your time — then briefs you on why to go and who to look out for when you get there.",
    leaveWith: [
      "An agent scanning events across your industry and city — and adding them to your calendar",
      "Top tips on Claude token maxing",
      "A new skill and prompt bank for you to keep",
    ],
    who:
      "Anyone short on time who wants to meet the right people in Geneva — for business, for life, or both.",
  },
  {
    id: "s3",
    priceId: "workshop_cos_agents_s3",
    number: 3,
    date: "Sunday, 25 October 2026",
    title: "Never Walk into a Meeting Blind",
    oneLiner:
      "Auto-prep on the person, company and purpose before a meeting, plus a follow-up drafted the moment it ends.",
    body:
      "If you're a busy professional with a lot of meetings, preparing for them and following up after can be exhausting. Build an agent that preps you on the person, the company and the purpose before every meeting, drafts your follow-up the second it ends, and chases if needed. If you've ever scrambled ten minutes before a call, this one's for you.",
    leaveWith: [
      "A working pre- and post-meeting agent",
      "Top tips on Claude token maxing",
      "A skill and prompt bank to take home",
    ],
    who:
      "Busy professionals who want to walk into back-to-back meetings better prepared and never let follow-up slide.",
    prereq: "What meeting notes tool do you use?",
  },
  {
    id: "s4",
    priceId: "workshop_cos_agents_s4",
    number: 4,
    date: "Sunday, 1 November 2026",
    title: "Time to Stop AI Slop",
    oneLiner:
      "Train your AI to think and write like you, then turn the week's news into a LinkedIn post and a newsletter people actually want to read.",
    body:
      "If Claude's output sounds like AI slop and you rewrite it all anyway, it's time to clone your voice. Get better at knowing how you sound, train Claude on your actual voice and style, then build an agent that produces weekly content consistently without you spending hours.",
    leaveWith: [
      "Claude trained on how you think and write (email, posts, contracts)",
      "A weekly content agent that scrapes and writes for LinkedIn, Substack and more",
      "Top tips on Claude token maxing",
      "A skill and prompt bank to take home",
    ],
    who:
      "Anyone who wants to create content online and level up their communication, but is tired of Claude sounding like a robot instead of them.",
    prereq: "Answer a few questions on your style.",
  },
  {
    id: "s5",
    priceId: "workshop_cos_agents_s5",
    number: 5,
    date: "Sunday, 8 November 2026",
    title: "What Did I Even Get Done This Week?",
    oneLiner:
      "Daily and weekly recaps of your (or your team's) work and wins, plus the industry, location and regulatory news that actually affects you.",
    body:
      "Keeping tabs on different projects internally while keeping up with changes around the world gets overwhelming. Build an agent that recaps your daily and weekly wins, and one that filters the industry and regulatory news relevant to you. Useful for performance reviews, LinkedIn posts, newsletters and client communication.",
    leaveWith: [
      "Two working agents: your personal dashboard and an industry news brief",
      "Top tips on Claude token maxing",
      "A skill and prompt bank to take home",
    ],
    who:
      "Anyone who wants to keep tabs on their team's work week and achievements, post regularly on LinkedIn, send newsletters or keep clients updated — but never has time to sit down and review it.",
    prereq: "Any URLs you want to use for news?",
  },
];

const Nav = () => {
  const navigate = useNavigate();
  return (
    <nav
      className="fixed top-0 inset-x-0 z-50 h-14 flex items-center justify-between px-6 border-b"
      style={{ background: "rgba(247,244,238,0.94)", borderColor: "var(--warm-border)" }}
    >
      <a href="/" className="font-display text-ink" style={{ fontSize: 21 }}>Traidupp</a>
      <button onClick={() => navigate("/workshop")} className="text-ink" style={{ fontSize: 13 }}>
        ← All workshops
      </button>
    </nav>
  );
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  fontSize: 14,
  border: "1px solid var(--warm-border)",
  borderRadius: 8,
  background: "#fff",
  color: "var(--ink)",
  fontFamily: "inherit",
  outline: "none",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 12,
  fontWeight: 500,
  letterSpacing: "0.04em",
  textTransform: "uppercase",
  marginBottom: 6,
};

const WorkshopAgentSeries = () => {
  const { toast } = useToast();
  const [selected, setSelected] = useState<string[]>([]);
  const [expanded, setExpanded] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [form, setForm] = useState({ fullName: "", email: "", phone: "" });

  useEffect(() => { window.scrollTo(0, 0); }, []);

  const chosen = useMemo(
    () => SESSIONS.filter((s) => selected.includes(s.id)),
    [selected],
  );
  const isBundle = chosen.length === SESSIONS.length;
  const total = isBundle ? BUNDLE_CHF : chosen.length * PRICE_CHF;
  const [discountCode, setDiscountCode] = useState("");
  // Discount codes apply to individual sessions only — the 5-session
  // bundle is already discounted and always stays CHF 300.
  const DISCOUNT_CODES: Record<string, number> = { FRIENDS30: 30, SWISSAI40: 40 };
  const discountPercent = DISCOUNT_CODES[discountCode.trim().toUpperCase()] ?? 0;
  const discountValid = discountPercent > 0;
  const discountApplies = discountValid && !isBundle;
  const finalTotal = discountApplies
    ? chosen.map(() => PRICE_CHF).reduce((sum, p) => sum + Math.round(p * (100 - discountPercent)) / 100, 0)
    : total;

  const toggleSelect = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const toggleExpand = (id: string) =>
    setExpanded((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const reserve = async () => {
    if (submitting) return;
    if (!chosen.length) {
      toast({ title: "Pick at least one session", variant: "destructive" });
      return;
    }
    if (!form.fullName.trim() || !form.email.trim()) {
      toast({ title: "Name and email are required", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const returnUrl = `${window.location.origin}/workshop/chief-of-staff-agents/return?session_id={CHECKOUT_SESSION_ID}`;
      const priceIds = isBundle ? [BUNDLE_PRICE_ID] : chosen.map((s) => s.priceId);
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: {
          priceIds,
          ...(discountApplies && { discountCode: discountCode.trim() }),
          environment: getStripeEnvironment(),
          returnUrl,
          customerEmail: form.email.trim(),
          customerName: form.fullName.trim(),
          customerPhone: form.phone.trim(),
          metadata: {
            fullName: form.fullName.trim(),
            email: form.email.trim(),
            phone: form.phone.trim(),
            workshop: "chief-of-staff-agents-geneva-2026",
            workshop_slug: "chief-of-staff-agents-geneva-2026",
            workshopTitle: "Build Your Own Chief of Staff Agents",
            workshopLocation: "Voisin de St Gervais, Bd James-Fazy 8, 1201 Geneva",
            workshopSchedule: "3 hours, hands-on — exact start time confirmed by email",
            sessions: chosen
              .map((s) => `Session ${s.number} · ${s.date} · ${s.title}`)
              .join(" | "),
            ...(isBundle && { bundle: "5-session-bundle" }),
          },
        },
      });
      if (error || !data?.clientSecret) throw new Error(error?.message || "Could not start checkout.");
      setClientSecret(data.clientSecret);
      setTimeout(() => {
        document.getElementById("checkout")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
    } catch (err) {
      toast({
        title: "Something went wrong.",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream text-ink">
      <Nav />
      <main style={{ paddingTop: 56 }}>
        <div className="mx-auto" style={{ maxWidth: 680, padding: "32px 1.5rem 72px" }}>
          <PaymentTestModeBanner />

          <div style={{ fontSize: 11, letterSpacing: 3, opacity: 0.5, textTransform: "uppercase" }}>
            Chief of Staff with Claude · Geneva
          </div>
          <hr style={{ border: 0, borderTop: "1px solid var(--warm-border)", margin: "12px 0 20px" }} />

          <h1 className="font-display" style={{ fontSize: "clamp(30px,5vw,44px)", lineHeight: 1.08, marginBottom: 12 }}>
            Build your own Chief of Staff Agents
          </h1>
          <p className="text-muted-warm" style={{ fontSize: 16, lineHeight: 1.6, marginBottom: 8 }}>
            Five standalone Sunday sessions. Three hours each, hands-on, no coding required — just a laptop
            and your real to-do list. Attend one or take the whole series.
          </p>
          <p style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, opacity: 0.6, marginBottom: 28 }}>
            CHF {PRICE_CHF} per session · CHF {BUNDLE_CHF} for all 5 (save CHF {SESSIONS.length * PRICE_CHF - BUNDLE_CHF}) · Voisin de St Gervais, Bd James-Fazy 8, 1201 Geneva
          </p>

          <h2 className="font-display" style={{ fontSize: 22, marginBottom: 12 }}>Choose your sessions</h2>

          {isBundle && (
            <div
              style={{
                background: "#F0EBE3",
                border: "1px solid var(--ink)",
                padding: "12px 16px",
                marginBottom: 16,
                fontSize: 14,
              }}
            >
              <strong>5-session bundle applied</strong> — CHF {BUNDLE_CHF} instead of CHF {SESSIONS.length * PRICE_CHF} (save CHF {SESSIONS.length * PRICE_CHF - BUNDLE_CHF}).
            </div>
          )}

          <div className="flex flex-col gap-3">
            {SESSIONS.map((s) => {
              const on = selected.includes(s.id);
              const open = expanded.includes(s.id);
              return (
                <div
                  key={s.id}
                  style={{
                    border: on ? "1px solid var(--ink)" : "1px solid var(--warm-border)",
                    background: on ? "#F0EBE3" : "#F7F4EE",
                    padding: "16px 18px",
                    borderRadius: 12,
                  }}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      aria-label={on ? `Deselect ${s.title}` : `Select ${s.title}`}
                      onClick={() => toggleSelect(s.id)}
                      style={{
                        marginTop: 2,
                        width: 18,
                        height: 18,
                        flex: "0 0 18px",
                        border: "1px solid var(--ink)",
                        background: on ? "var(--ink)" : "transparent",
                        color: "#F7F4EE",
                        fontSize: 12,
                        lineHeight: "16px",
                        textAlign: "center",
                        cursor: "pointer",
                      }}
                    >
                      {on ? "✓" : ""}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleExpand(s.id)}
                      className="text-left w-full"
                      style={{ minWidth: 0, cursor: "pointer", background: "transparent", border: "none", padding: 0 }}
                    >
                      <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, opacity: 0.6, marginBottom: 4 }}>
                        Session {s.number} · {s.date} · CHF {PRICE_CHF}
                      </div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="font-display" style={{ fontSize: 21, lineHeight: 1.15, marginBottom: 4 }}>
                          {s.title}
                        </div>
                        <span
                          aria-hidden
                          style={{
                            flex: "0 0 20px",
                            fontSize: 13,
                            opacity: 0.55,
                            transform: open ? "rotate(180deg)" : "rotate(0deg)",
                            transition: "transform 200ms ease",
                          }}
                        >
                          ▼
                        </span>
                      </div>
                      <p style={{ fontSize: 14, lineHeight: 1.5, color: "var(--muted-warm)" }}>{s.oneLiner}</p>
                    </button>
                  </div>

                  {open && (
                    <div style={{ paddingLeft: 30, marginTop: 12 }}>
                      <p className="text-muted-warm" style={{ fontSize: 14, lineHeight: 1.6, marginBottom: 14 }}>
                        {s.body}
                      </p>
                      <div style={{ fontSize: 12, letterSpacing: 2, opacity: 0.55, textTransform: "uppercase", marginBottom: 6 }}>
                        You'll leave with
                      </div>
                      <ul style={{ borderLeft: "2px solid #2a2820", paddingLeft: 16, marginBottom: 14 }}>
                        {s.leaveWith.map((l) => (
                          <li key={l} style={{ fontSize: 14, lineHeight: 1.8 }}>{l}</li>
                        ))}
                      </ul>
                      <p className="text-muted-warm" style={{ fontSize: 13.5, lineHeight: 1.6 }}>
                        <strong style={{ color: "var(--ink)" }}>Who it's for: </strong>{s.who}
                      </p>
                      {s.prereq && (
                        <p className="text-muted-warm" style={{ fontSize: 13, lineHeight: 1.6, marginTop: 8 }}>
                          <strong style={{ color: "var(--ink)" }}>Before you come: </strong>{s.prereq}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div style={{ background: "#F0EBE3", padding: 24, marginTop: 32 }}>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, lineHeight: 2 }}>
              <div><span style={{ fontWeight: 600, color: "var(--ink)" }}>Format:</span> 3 hours, hands-on. No coding required.</div>
              <div><span style={{ fontWeight: 600, color: "var(--ink)" }}>Location:</span> Voisin de St Gervais, Bd James-Fazy 8, 1201 Geneva</div>
              <div><span style={{ fontWeight: 600, color: "var(--ink)" }}>Included:</span> prompt bank, a custom skill you keep, top Claude tips, optional support afterwards</div>
              <div><span style={{ fontWeight: 600, color: "var(--ink)" }}>Also included:</span> certificate of completion + tax-deductible invoice</div>
              <div><span style={{ fontWeight: 600, color: "var(--ink)" }}>Price:</span> CHF {PRICE_CHF} per session</div>
            </div>
          </div>

          {!clientSecret && (
            <div style={{ marginTop: 40 }}>
              <hr style={{ border: 0, borderTop: "1px solid var(--warm-border)", marginBottom: 24 }} />
              <h2 className="font-display" style={{ fontSize: 24, marginBottom: 4 }}>RSVP and pay</h2>
              <p className="text-muted-warm" style={{ fontSize: 14, marginBottom: 20 }}>
                {chosen.length
                  ? isBundle
                    ? `All 5 sessions selected · CHF ${total} (save CHF ${SESSIONS.length * PRICE_CHF - BUNDLE_CHF})`
                    : `${chosen.length} session${chosen.length > 1 ? "s" : ""} selected · CHF ${total}`
                  : "Select at least one session above."}
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label style={labelStyle}>Full name</label>
                  <input
                    style={inputStyle}
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label style={labelStyle}>Email address</label>
                  <input
                    style={inputStyle}
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@company.com"
                  />
                </div>
                <div>
                  <label style={labelStyle}>Phone (with country code)</label>
                  <input
                    style={inputStyle}
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+41 79 000 00 00"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label style={labelStyle}>Discount code (optional)</label>
                  <input
                    style={inputStyle}
                    value={discountCode}
                    onChange={(e) => setDiscountCode(e.target.value.slice(0, 40))}
                    placeholder="Enter code"
                  />
                  {discountCode.trim() && (
                    <p style={{ fontSize: 12, marginTop: 6, opacity: discountApplies ? 1 : 0.6 }}>
                      {discountApplies
                        ? `Code applied — ${discountPercent}% off. New total CHF ${finalTotal} (was CHF ${total}).`
                        : discountValid && isBundle
                          ? "Code not needed — the 5-session bundle is already discounted to CHF 300."
                          : "Code not recognised."}
                    </p>
                  )}
                </div>
              </div>

              <button
                onClick={reserve}
                disabled={submitting || !chosen.length}
                className="btn-base bg-ink text-cream"
                style={{
                  marginTop: 24,
                  padding: "16px 40px",
                  fontSize: 14,
                  fontWeight: 500,
                  opacity: submitting || !chosen.length ? 0.5 : 1,
                  width: "100%",
                }}
              >
                {submitting ? "Opening secure checkout…" : `Reserve my seat${chosen.length > 1 ? "s" : ""} — CHF ${finalTotal} →`}
              </button>
              <p style={{ fontSize: 12, opacity: 0.55, marginTop: 10, textAlign: "center" }}>
                Secure payment by card, Apple Pay or Google Pay. Invoice sent by email.
              </p>
            </div>
          )}

          {clientSecret && (
            <div id="checkout" style={{ marginTop: 40 }}>
              <EmbeddedCheckoutProvider stripe={getStripe()} options={{ clientSecret }}>
                <EmbeddedCheckout />
              </EmbeddedCheckoutProvider>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default WorkshopAgentSeries;
