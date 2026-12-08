import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { getStripe, getStripeEnvironment } from "@/lib/stripe";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";

const PRICE_ID = "workshop_ai_chief_of_staff_early_bird";

const INDUSTRIES = [
  "Accounting", "Advertising & Marketing", "Aerospace & Defense", "Agriculture", "Architecture",
  "Automotive", "Banking", "Biotechnology", "Construction", "Consulting", "Consumer Goods",
  "Education", "Energy & Utilities", "Engineering", "Entertainment & Media", "Fashion & Apparel",
  "Financial Services", "Food & Beverage", "Government", "Healthcare", "Hospitality & Travel",
  "Human Resources", "Insurance", "Investment Management", "Legal", "Logistics & Supply Chain",
  "Luxury Goods", "Manufacturing", "Non-profit", "Pharmaceuticals", "Private Equity",
  "Public Relations", "Real Estate", "Recruitment", "Research", "Retail", "Sports",
  "Technology / Software", "Telecommunications", "Transportation", "Venture Capital",
  "Wellness & Beauty", "Other",
];

const COUNTRY_CODES = [
  { code: "+41", label: "🇨🇭 +41" }, { code: "+1", label: "🇺🇸 +1" }, { code: "+44", label: "🇬🇧 +44" },
  { code: "+33", label: "🇫🇷 +33" }, { code: "+49", label: "🇩🇪 +49" }, { code: "+34", label: "🇪🇸 +34" },
  { code: "+39", label: "🇮🇹 +39" }, { code: "+31", label: "🇳🇱 +31" }, { code: "+32", label: "🇧🇪 +32" },
  { code: "+351", label: "🇵🇹 +351" }, { code: "+353", label: "🇮🇪 +353" }, { code: "+46", label: "🇸🇪 +46" },
  { code: "+47", label: "🇳🇴 +47" }, { code: "+45", label: "🇩🇰 +45" }, { code: "+358", label: "🇫🇮 +358" },
  { code: "+43", label: "🇦🇹 +43" }, { code: "+48", label: "🇵🇱 +48" }, { code: "+420", label: "🇨🇿 +420" },
  { code: "+30", label: "🇬🇷 +30" }, { code: "+90", label: "🇹🇷 +90" }, { code: "+971", label: "🇦🇪 +971" },
  { code: "+966", label: "🇸🇦 +966" }, { code: "+972", label: "🇮🇱 +972" }, { code: "+91", label: "🇮🇳 +91" },
  { code: "+86", label: "🇨🇳 +86" }, { code: "+81", label: "🇯🇵 +81" }, { code: "+82", label: "🇰🇷 +82" },
  { code: "+65", label: "🇸🇬 +65" }, { code: "+852", label: "🇭🇰 +852" }, { code: "+61", label: "🇦🇺 +61" },
  { code: "+64", label: "🇳🇿 +64" }, { code: "+27", label: "🇿🇦 +27" }, { code: "+234", label: "🇳🇬 +234" },
  { code: "+55", label: "🇧🇷 +55" }, { code: "+52", label: "🇲🇽 +52" }, { code: "+54", label: "🇦🇷 +54" },
  { code: "+56", label: "🇨🇱 +56" },
];

const Nav = () => {
  const navigate = useNavigate();
  return (
    <nav
      className="fixed top-0 inset-x-0 z-50 h-14 flex items-center justify-between px-6 border-b"
      style={{ background: "rgba(247,244,238,0.94)", borderColor: "var(--warm-border)" }}
    >
      <a href="/" className="font-display text-ink" style={{ fontSize: 21 }}>Traidupp</a>
      <div className="flex items-center gap-5">
        <button
          onClick={() => navigate("/workshop/ai-chief-of-staff")}
          className="text-ink"
          style={{ fontSize: 13 }}
        >
          ← Back to workshop
        </button>
      </div>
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
  color: "var(--ink)",
};

const sectionTitle: React.CSSProperties = {
  fontSize: 11,
  letterSpacing: "3px",
  fontWeight: 400,
  opacity: 0.55,
  textTransform: "uppercase",
  marginBottom: 8,
};

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <label style={labelStyle}>{label}</label>
    {children}
  </div>
);

const WorkshopChiefOfStaffBook = () => {
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    countryCode: "+41",
    phoneNumber: "",
    jobTitle: "",
    industry: "",
    currentAiTools: "",
    workflowsToImprove: "",
    biggestFrustration: "",
    dietaryRequirements: "",
    referralSource: "",
    // payment
    billingFullName: "",
    billingEmail: "",
    billingAddress: "",
    companyName: "",
    vatNumber: "",
    discountCode: "",
  });

  const normalizedDiscount = form.discountCode.trim().toUpperCase();
  const discountValid = normalizedDiscount === "SPECIAL30";
  const finalPrice = discountValid ? 500 : 800;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const update =
    (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const required: Array<[keyof typeof form, string]> = [
      ["fullName", "Full name"],
      ["email", "Email"],
      ["phoneNumber", "Phone number"],
      ["jobTitle", "Job title"],
      ["industry", "Industry"],
      ["workflowsToImprove", "Workflows to improve"],
      ["billingFullName", "Billing full name"],
      ["billingEmail", "Billing email"],
      ["billingAddress", "Billing address"],
    ];
    for (const [k, label] of required) {
      if (!String(form[k]).trim()) {
        toast({ title: `${label} is required.`, variant: "destructive" });
        return;
      }
    }

    if (form.discountCode.trim() && !discountValid) {
      toast({
        title: "Discount code not recognised.",
        description: "Remove or correct the code to continue.",
        variant: "destructive",
      });
      return;
    }

    setShowReview(true);
    setTimeout(() => {
      document.getElementById("review")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const confirmAndPay = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const returnUrl = `${window.location.origin}/workshop/ai-chief-of-staff/return?session_id={CHECKOUT_SESSION_ID}`;

      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: {
          priceId: PRICE_ID,
          environment: getStripeEnvironment(),
          returnUrl,
          customerEmail: form.billingEmail.trim() || form.email.trim(),
          customerName: form.billingFullName.trim() || form.fullName.trim(),
          customerPhone: `${form.countryCode} ${form.phoneNumber.trim()}`,
          billingAddress: form.billingAddress.trim(),
          workshopSlug: "ai-chief-of-staff-geneva-2026-07-11",
          seatLimit: 30,
          discountCode: discountValid ? normalizedDiscount : undefined,
          metadata: {
            fullName: form.fullName.trim(),
            email: form.email.trim(),
            phone: `${form.countryCode} ${form.phoneNumber.trim()}`,
            jobTitle: form.jobTitle.trim(),
            industry: form.industry,
            companyName: form.companyName.trim(),
            vatNumber: form.vatNumber.trim(),
            currentAiTools: form.currentAiTools.trim(),
            workflowsToImprove: form.workflowsToImprove.trim(),
            biggestFrustration: form.biggestFrustration.trim(),
            dietaryRequirements: form.dietaryRequirements.trim(),
            referralSource: form.referralSource.trim(),
            workshop: "ai-chief-of-staff-geneva-2026-07-11",
          },
        },
      });

      if (error || !data?.clientSecret) {
        // Detect sold-out (409) coming through the FunctionsHttpError.
        const ctx = (error as unknown as { context?: Response })?.context;
        if (ctx && ctx.status === 409) {
          try {
            const payload = await ctx.clone().json();
            if (payload?.soldOut) {
              toast({
                title: "Sold out",
                description: "All 30 seats for this workshop have been booked.",
                variant: "destructive",
              });
              return;
            }
          } catch { /* fall through */ }
        }
        throw new Error(error?.message || "Could not start checkout.");
      }

      setClientSecret(data.clientSecret);
      setTimeout(() => {
        document.getElementById("checkout")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
    } catch (err) {
      console.error(err);
      toast({
        title: "Something went wrong.",
        description: err instanceof Error ? err.message : "Please try again in a moment.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream text-ink">
      <PaymentTestModeBanner />
      <Nav />
      <main style={{ paddingTop: 80 }}>
        <section style={{ padding: "0 1.5rem" }}>
          <div className="mx-auto" style={{ maxWidth: 720 }}>
            {/* DESCRIPTION */}
            <p style={sectionTitle}>Workshop · Geneva</p>
            <hr style={{ border: 0, borderTop: "1px solid var(--warm-border)", marginBottom: 16 }} />
            <h1
              className="font-display"
              style={{ fontSize: "clamp(28px, 4vw, 40px)", lineHeight: 1.05, marginBottom: 8 }}
            >
              Reserve your seat
            </h1>
            <p className="text-muted-warm" style={{ fontSize: 15, lineHeight: 1.55, marginBottom: 8 }}>
              Build Your Personal AI Chief of Staff in One Day · Saturday, July 11th, 2026 · Geneva, Switzerland.
            </p>

            {!clientSecret && !showReview && (
              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 32 }}>

                {/* SECTION 1: PARTICIPANT */}
                <div>
                  <h2 className="font-display" style={{ fontSize: 22, marginBottom: 4 }}>
                    1. Your information
                  </h2>
                  <p className="text-muted-warm" style={{ fontSize: 14, marginBottom: 16 }}>
                    Tell us a bit about you so we can tailor the workshop.
                  </p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    <Field label="Full name *">
                      <input style={inputStyle} value={form.fullName} onChange={update("fullName")} required maxLength={200} />
                    </Field>

                    <Field label="Email address *">
                      <input style={inputStyle} type="email" value={form.email} onChange={update("email")} required maxLength={320} />
                    </Field>

                    <Field label="Phone number *">
                      <div style={{ display: "grid", gridTemplateColumns: "120px 1fr", gap: 8 }}>
                        <select style={inputStyle} value={form.countryCode} onChange={update("countryCode")}>
                          {COUNTRY_CODES.map((c) => (
                            <option key={c.code} value={c.code}>{c.label}</option>
                          ))}
                        </select>
                        <input
                          style={inputStyle}
                          type="tel"
                          inputMode="tel"
                          value={form.phoneNumber}
                          onChange={update("phoneNumber")}
                          required
                          placeholder="Phone number"
                          maxLength={30}
                        />
                      </div>
                    </Field>

                    <Field label="Job title *">
                      <input
                        style={inputStyle}
                        value={form.jobTitle}
                        onChange={update("jobTitle")}
                        required
                        placeholder="e.g. Head of Operations"
                        maxLength={150}
                      />
                    </Field>

                    <Field label="Industry *">
                      <select style={inputStyle} value={form.industry} onChange={update("industry")} required>
                        <option value="" disabled>Select your industry</option>
                        {INDUSTRIES.map((i) => <option key={i} value={i}>{i}</option>)}
                      </select>
                    </Field>

                    <Field label="Current AI tools you use">
                      <input
                        style={inputStyle}
                        value={form.currentAiTools}
                        onChange={update("currentAiTools")}
                        placeholder="e.g. ChatGPT, Claude, Notion AI"
                        maxLength={300}
                      />
                    </Field>

                    <Field label="Workflows you want to improve *">
                      <textarea
                        style={{ ...inputStyle, minHeight: 90, resize: "vertical" }}
                        value={form.workflowsToImprove}
                        onChange={update("workflowsToImprove")}
                        required
                        placeholder='e.g. "Weekly client update emails to five portfolio companies"'
                        maxLength={1000}
                      />
                    </Field>

                    <Field label="Biggest frustration with how you currently work">
                      <textarea
                        style={{ ...inputStyle, minHeight: 90, resize: "vertical" }}
                        value={form.biggestFrustration}
                        onChange={update("biggestFrustration")}
                        placeholder="What slows you down or drains your time?"
                        maxLength={1000}
                      />
                    </Field>

                    <Field label="Dietary requirements">
                      <input
                        style={inputStyle}
                        value={form.dietaryRequirements}
                        onChange={update("dietaryRequirements")}
                        placeholder="Allergies, vegetarian, vegan, halal, kosher…"
                        maxLength={300}
                      />
                    </Field>

                    <Field label="How did you hear about the workshop?">
                      <input
                        style={inputStyle}
                        value={form.referralSource}
                        onChange={update("referralSource")}
                        placeholder="LinkedIn, friend, search…"
                        maxLength={300}
                      />
                    </Field>
                  </div>
                </div>

                {/* SECTION 2: BILLING */}
                <div>
                  <h2 className="font-display" style={{ fontSize: 22, marginBottom: 4 }}>
                    2. Billing details
                  </h2>
                  <p className="text-muted-warm" style={{ fontSize: 14, marginBottom: 16 }}>
                    Used for your invoice. Payment is taken securely on the next step.
                  </p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    <Field label="Full name (billing) *">
                      <input style={inputStyle} value={form.billingFullName} onChange={update("billingFullName")} required maxLength={200} />
                    </Field>

                    <Field label="Email address (billing) *">
                      <input style={inputStyle} type="email" value={form.billingEmail} onChange={update("billingEmail")} required maxLength={320} />
                    </Field>

                    <Field label="Billing address *">
                      <textarea
                        style={{ ...inputStyle, minHeight: 80, resize: "vertical" }}
                        value={form.billingAddress}
                        onChange={update("billingAddress")}
                        required
                        placeholder="Street, postcode, city, country"
                        maxLength={500}
                      />
                    </Field>

                    <Field label="Company name">
                      <input style={inputStyle} value={form.companyName} onChange={update("companyName")} maxLength={200} />
                    </Field>

                    <Field label="VAT number">
                      <input style={inputStyle} value={form.vatNumber} onChange={update("vatNumber")} maxLength={50} />
                    </Field>

                    <Field label="Discount code">
                      <input
                        style={inputStyle}
                        value={form.discountCode}
                        onChange={update("discountCode")}
                        placeholder="Enter code (optional)"
                        maxLength={50}
                        autoCapitalize="characters"
                      />
                      {form.discountCode.trim() && (
                        <p
                          style={{
                            marginTop: 6,
                            fontSize: 12,
                            color: discountValid ? "var(--ink)" : "#a33",
                          }}
                        >
                          {discountValid
                            ? `✓ Code applied — new price CHF ${finalPrice}.`
                            : "Code not recognised."}
                        </p>
                      )}
                    </Field>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-start" }}>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-base bg-ink text-cream rounded-full"
                    style={{
                      padding: "14px 28px",
                      fontSize: 14,
                      fontWeight: 500,
                      opacity: submitting ? 0.6 : 1,
                      cursor: submitting ? "wait" : "pointer",
                    }}
                  >
                    {submitting ? "Preparing checkout…" : "Review your booking →"}
                  </button>
                  <p className="text-ink" style={{ fontSize: 12, opacity: 0.55 }}>
                    CHF {finalPrice}
                    {discountValid ? " (SPECIAL30 applied) " : " "}
                    · Secure payment. Cards, Twint, and other local methods accepted at checkout.
                  </p>
                </div>
              </form>
            )}

            {!clientSecret && showReview && (
              <div id="review" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                <div>
                  <h2 className="font-display" style={{ fontSize: 22, marginBottom: 4 }}>
                    Review your booking
                  </h2>
                  <p className="text-muted-warm" style={{ fontSize: 14 }}>
                    Check the details below, then continue to secure payment.
                  </p>
                </div>

                <div
                  style={{
                    border: "1px solid var(--warm-border)",
                    borderRadius: 8,
                    background: "#fff",
                    padding: 20,
                    display: "flex",
                    flexDirection: "column",
                    gap: 14,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 500 }}>
                        AI Chief of Staff Workshop
                      </div>
                      <div className="text-muted-warm" style={{ fontSize: 13 }}>
                        Saturday, July 11th, 2026 · Geneva, Switzerland · 1 seat
                      </div>
                    </div>
                    <div style={{ fontSize: 15, whiteSpace: "nowrap" }}>CHF 800</div>
                  </div>

                  {discountValid && (
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 16,
                        fontSize: 14,
                        color: "#3DB86A",
                      }}
                    >
                      <span>Discount · {normalizedDiscount}</span>
                      <span>− CHF 300</span>
                    </div>
                  )}

                  <hr style={{ border: 0, borderTop: "1px solid var(--warm-border)" }} />

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 16,
                      fontSize: 16,
                      fontWeight: 500,
                    }}
                  >
                    <span>Total (VAT incl.)</span>
                    <span>CHF {finalPrice}</span>
                  </div>
                </div>

                <div
                  style={{
                    border: "1px solid var(--warm-border)",
                    borderRadius: 8,
                    padding: 20,
                    fontSize: 13,
                    lineHeight: 1.65,
                    display: "grid",
                    gridTemplateColumns: "140px 1fr",
                    rowGap: 8,
                    columnGap: 16,
                  }}
                >
                  <div className="text-muted-warm">Name</div>
                  <div>{form.fullName}</div>
                  <div className="text-muted-warm">Email</div>
                  <div>{form.email}</div>
                  <div className="text-muted-warm">Phone</div>
                  <div>{form.countryCode} {form.phoneNumber}</div>
                  <div className="text-muted-warm">Job title</div>
                  <div>{form.jobTitle}</div>
                  <div className="text-muted-warm">Industry</div>
                  <div>{form.industry}</div>
                  <div className="text-muted-warm">Billing name</div>
                  <div>{form.billingFullName}</div>
                  <div className="text-muted-warm">Billing email</div>
                  <div>{form.billingEmail}</div>
                  <div className="text-muted-warm">Billing address</div>
                  <div style={{ whiteSpace: "pre-wrap" }}>{form.billingAddress}</div>
                  {form.companyName && (
                    <>
                      <div className="text-muted-warm">Company</div>
                      <div>{form.companyName}</div>
                    </>
                  )}
                  {form.vatNumber && (
                    <>
                      <div className="text-muted-warm">VAT number</div>
                      <div>{form.vatNumber}</div>
                    </>
                  )}
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16 }}>
                  <button
                    type="button"
                    onClick={confirmAndPay}
                    disabled={submitting}
                    className="btn-base bg-ink text-cream rounded-full"
                    style={{
                      padding: "14px 28px",
                      fontSize: 14,
                      fontWeight: 500,
                      opacity: submitting ? 0.6 : 1,
                      cursor: submitting ? "wait" : "pointer",
                    }}
                  >
                    {submitting ? "Preparing checkout…" : `Confirm & pay CHF ${finalPrice} →`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowReview(false)}
                    className="text-ink"
                    style={{ fontSize: 13, textDecoration: "underline", opacity: 0.65 }}
                  >
                    ← Edit details
                  </button>
                </div>
              </div>
            )}



            {clientSecret && (
              <div>
                <h2 className="font-display" style={{ fontSize: 22, marginBottom: 12 }}>
                  Complete your payment
                </h2>
                <div id="checkout" style={{ background: "#fff", border: "1px solid var(--warm-border)", borderRadius: 8, overflow: "hidden" }}>
                  <EmbeddedCheckoutProvider stripe={getStripe()} options={{ clientSecret }}>
                    <EmbeddedCheckout />
                  </EmbeddedCheckoutProvider>
                </div>
                <button
                  type="button"
                  onClick={() => setClientSecret(null)}
                  className="text-ink"
                  style={{ fontSize: 13, marginTop: 16, textDecoration: "underline", opacity: 0.65 }}
                >
                  ← Edit my details
                </button>
              </div>
            )}

            <div style={{ height: 80 }} />
          </div>
        </section>
      </main>
    </div>
  );
};

export default WorkshopChiefOfStaffBook;
