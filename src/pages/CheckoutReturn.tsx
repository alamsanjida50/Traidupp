import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { getStripeEnvironment } from "@/lib/stripe";

type VerifyState =
  | { kind: "loading" }
  | { kind: "missing" }
  | { kind: "unpaid" }
  | { kind: "error"; message: string }
  | {
      kind: "paid";
      email: string;
      fullName: string;
      amountFormatted: string;
      invoicePdfUrl?: string | null;
      invoiceHostedUrl?: string | null;
      invoiceNumber?: string | null;
      sessions: string[];
      workshopTitle?: string | null;
      workshopLocation?: string | null;
      workshopSchedule?: string | null;
    };

const CheckoutReturn = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [state, setState] = useState<VerifyState>({ kind: "loading" });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (!sessionId) {
      setState({ kind: "missing" });
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const { data, error } = await supabase.functions.invoke("verify-checkout-session", {
          body: { sessionId, environment: getStripeEnvironment() },
        });
        if (cancelled) return;
        if (error) {
          setState({ kind: "error", message: error.message ?? "Could not verify payment." });
          return;
        }
        if (!data?.paid) {
          setState({ kind: "unpaid" });
          return;
        }
        setState({
          kind: "paid",
          email: data.email ?? "",
          fullName: data.fullName ?? "",
          amountFormatted: data.amountFormatted ?? "",
          invoicePdfUrl: data.invoicePdfUrl ?? null,
          invoiceHostedUrl: data.invoiceHostedUrl ?? null,
          invoiceNumber: data.invoiceNumber ?? null,
          sessions: Array.isArray(data.sessions) ? data.sessions : [],
          workshopTitle: data.workshopTitle ?? null,
          workshopLocation: data.workshopLocation ?? null,
          workshopSchedule: data.workshopSchedule ?? null,
        });
      } catch (e) {
        if (!cancelled) {
          setState({ kind: "error", message: e instanceof Error ? e.message : "Unknown error" });
        }
      }
    })();
    return () => { cancelled = true; };
  }, [sessionId]);

  return (
    <div className="min-h-screen bg-cream text-ink flex items-center justify-center px-6">
      <div className="mx-auto" style={{ maxWidth: 560 }}>
        <p style={{ fontSize: 11, letterSpacing: "3px", opacity: 0.55, textTransform: "uppercase", marginBottom: 12 }}>
          Workshop · Geneva
        </p>
        <hr style={{ border: 0, borderTop: "1px solid var(--warm-border)", marginBottom: 20 }} />

        {state.kind === "loading" && (
          <>
            <h1 className="font-display" style={{ fontSize: "clamp(28px, 4vw, 40px)", lineHeight: 1.05, marginBottom: 12 }}>
              Confirming your payment…
            </h1>
            <p className="text-muted-warm" style={{ fontSize: 15, lineHeight: 1.6, marginBottom: 24 }}>
              One moment while we verify your payment with Stripe.
            </p>
          </>
        )}

        {state.kind === "paid" && (
          <>
            <h1 className="font-display" style={{ fontSize: "clamp(28px, 4vw, 40px)", lineHeight: 1.05, marginBottom: 12 }}>
              {state.fullName ? `Your seat is reserved, ${state.fullName.split(" ")[0]}.` : "Your seat is reserved."}
            </h1>
            <p className="text-muted-warm" style={{ fontSize: 15, lineHeight: 1.6, marginBottom: 8 }}>
              Thank you. Your payment of <strong>{state.amountFormatted}</strong> has been received and your place at{" "}
              {state.workshopTitle || "the AI Chief of Staff workshop"} is confirmed.
            </p>
            <p className="text-muted-warm" style={{ fontSize: 15, lineHeight: 1.6, marginBottom: 24 }}>
              A confirmation has been sent to <strong>{state.email}</strong>.
            </p>

            {state.sessions.length > 0 && (
              <div
                style={{
                  border: "1px solid var(--warm-border)",
                  padding: 20,
                  marginBottom: 24,
                  background: "rgba(0,0,0,0.02)",
                }}
              >
                <p style={{ fontSize: 11, letterSpacing: "2px", opacity: 0.55, textTransform: "uppercase", marginBottom: 10 }}>
                  Your sessions
                </p>
                <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                  {state.sessions.map((s) => (
                    <li
                      key={s}
                      className="text-muted-warm"
                      style={{ fontSize: 14, lineHeight: 1.6, paddingLeft: 14, borderLeft: "2px solid #2a2820", marginBottom: 10 }}
                    >
                      {s}
                    </li>
                  ))}
                </ul>
                {(state.workshopSchedule || state.workshopLocation) && (
                  <div style={{ marginTop: 12, fontSize: 12, opacity: 0.6, lineHeight: 1.6, fontFamily: "var(--font-mono, monospace)" }}>
                    {state.workshopSchedule && <div>{state.workshopSchedule}</div>}
                    {state.workshopLocation && <div>{state.workshopLocation}</div>}
                  </div>
                )}
              </div>
            )}

            {(state.invoicePdfUrl || state.invoiceHostedUrl) && (
              <div
                style={{
                  border: "1px solid var(--warm-border)",
                  padding: 20,
                  marginBottom: 24,
                  background: "rgba(0,0,0,0.02)",
                }}
              >
                <p style={{ fontSize: 11, letterSpacing: "2px", opacity: 0.55, textTransform: "uppercase", marginBottom: 8 }}>
                  Invoice {state.invoiceNumber ? `· ${state.invoiceNumber}` : ""}
                </p>
                <p className="text-muted-warm" style={{ fontSize: 14, lineHeight: 1.5, marginBottom: 14 }}>
                  Your VAT-compliant invoice from Stripe is ready.
                </p>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  {state.invoicePdfUrl && (
                    <a
                      href={state.invoicePdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-base bg-ink text-cream inline-block"
                      style={{ padding: "10px 18px", fontSize: 13, fontWeight: 500 }}
                    >
                      ↓ Download PDF
                    </a>
                  )}
                  {state.invoiceHostedUrl && (
                    <a
                      href={state.invoiceHostedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-base inline-block"
                      style={{
                        padding: "10px 18px",
                        fontSize: 13,
                        fontWeight: 500,
                        border: "1px solid var(--warm-border)",
                      }}
                    >
                      View invoice
                    </a>
                  )}
                </div>
              </div>
            )}

            <p style={{ fontSize: 12, opacity: 0.5, marginBottom: 24 }}>
              Reference: <span style={{ fontFamily: "var(--font-mono, monospace)" }}>{sessionId}</span>
            </p>
          </>
        )}

        {state.kind === "unpaid" && (
          <>
            <h1 className="font-display" style={{ fontSize: "clamp(28px, 4vw, 40px)", lineHeight: 1.05, marginBottom: 12 }}>
              Payment not completed.
            </h1>
            <p className="text-muted-warm" style={{ fontSize: 15, lineHeight: 1.6, marginBottom: 24 }}>
              We could not confirm a successful payment for this session. If you believe this is a mistake, please email{" "}
              <a href="mailto:traidupp@gmail.com" className="underline">traidupp@gmail.com</a>.
            </p>
          </>
        )}

        {state.kind === "missing" && (
          <>
            <h1 className="font-display" style={{ fontSize: "clamp(28px, 4vw, 40px)", lineHeight: 1.05, marginBottom: 12 }}>
              No session information found.
            </h1>
            <p className="text-muted-warm" style={{ fontSize: 15, lineHeight: 1.6, marginBottom: 24 }}>
              If you completed a payment, please check your email for confirmation.
            </p>
          </>
        )}

        {state.kind === "error" && (
          <>
            <h1 className="font-display" style={{ fontSize: "clamp(28px, 4vw, 40px)", lineHeight: 1.05, marginBottom: 12 }}>
              We couldn't verify your payment.
            </h1>
            <p className="text-muted-warm" style={{ fontSize: 15, lineHeight: 1.6, marginBottom: 8 }}>
              {state.message}
            </p>
            <p className="text-muted-warm" style={{ fontSize: 15, lineHeight: 1.6, marginBottom: 24 }}>
              If you were charged, please email <a href="mailto:traidupp@gmail.com" className="underline">traidupp@gmail.com</a> with the reference below.
            </p>
            {sessionId && (
              <p style={{ fontSize: 12, opacity: 0.5, marginBottom: 24 }}>
                Reference: <span style={{ fontFamily: "var(--font-mono, monospace)" }}>{sessionId}</span>
              </p>
            )}
          </>
        )}

        <Link
          to="/workshop/ai-chief-of-staff"
          className="btn-base bg-ink text-cream rounded-full inline-block"
          style={{ padding: "12px 24px", fontSize: 14, fontWeight: 500 }}
        >
          ← Back to workshop
        </Link>
      </div>
    </div>
  );
};

export default CheckoutReturn;
