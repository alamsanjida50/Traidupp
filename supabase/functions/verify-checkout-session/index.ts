/**
 * Verifies a Stripe Checkout Session ID and returns a sanitized booking summary
 * for the post-payment success page. Does NOT expose any data unless the
 * session is actually paid.
 */
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { type StripeEnv, createStripeClient } from "../_shared/stripe.ts";

const supabaseAdmin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const body = await req.json();
    const sessionId = String(body.sessionId ?? "");
    const envParam = body.environment;
    const env: StripeEnv = envParam === "live" ? "live" : "sandbox";

    if (!sessionId.startsWith("cs_")) throw new Error("Invalid sessionId");

    const stripe = createStripeClient(env);
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["invoice"],
    });

    const paid = session.payment_status === "paid" || session.status === "complete";
    if (!paid) {
      return new Response(
        JSON.stringify({ paid: false, status: session.status, paymentStatus: session.payment_status }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Prefer the row we wrote in the webhook (richer data).
    const { data: booking } = await supabaseAdmin
      .from("workshop_bookings")
      .select("full_name, customer_email, amount_total, currency, workshop_slug, metadata")
      .eq("stripe_session_id", sessionId)
      .maybeSingle();

    const email = booking?.customer_email
      || session.customer_details?.email
      || session.customer_email
      || "";
    const fullName = booking?.full_name || session.metadata?.fullName || "";
    const amount = booking?.amount_total ?? session.amount_total ?? 0;
    const currency = (booking?.currency ?? session.currency ?? "chf").toUpperCase();

    // Session/workshop details for the confirmation page.
    const meta = {
      ...((booking?.metadata as Record<string, string> | null) ?? {}),
      ...((session.metadata as Record<string, string> | null) ?? {}),
    };
    const sessions = String(meta.sessions ?? "")
      .split(" | ")
      .map((x) => x.trim())
      .filter(Boolean);
    const workshopTitle = meta.workshopTitle ?? null;
    const workshopLocation = meta.workshopLocation ?? null;
    const workshopSchedule = meta.workshopSchedule ?? null;

    // Surface Stripe-hosted invoice + PDF for the confirmation page.
    let invoicePdfUrl: string | null = null;
    let invoiceHostedUrl: string | null = null;
    let invoiceNumber: string | null = null;
    const invoice = typeof session.invoice === "string"
      ? (session.invoice ? await stripe.invoices.retrieve(session.invoice) : null)
      : session.invoice;
    if (invoice) {
      invoicePdfUrl = invoice.invoice_pdf ?? null;
      invoiceHostedUrl = invoice.hosted_invoice_url ?? null;
      invoiceNumber = invoice.number ?? null;
    }

    return new Response(
      JSON.stringify({
        paid: true,
        email,
        fullName,
        amount,
        currency,
        amountFormatted: `${currency} ${(amount / 100).toFixed(2)}`,
        sessions,
        workshopTitle,
        workshopLocation,
        workshopSchedule,
        invoicePdfUrl,
        invoiceHostedUrl,
        invoiceNumber,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    console.error("verify-checkout-session error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
