/**
 * Stripe webhook handler.
 *
 * Triggered by Stripe on payment events. Currently handles `checkout.session.completed`
 * for the AI Chief of Staff workshop:
 *   - Inserts the paid booking into `workshop_bookings` (idempotent on session id)
 *   - Sends a confirmation email to the customer
 *   - Sends an admin notification email to traidupp@gmail.com
 *
 * URL pattern: /functions/v1/payments-webhook?env=sandbox  (or env=live)
 */
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { type StripeEnv, createStripeClient } from "../_shared/stripe.ts";
import { sendTemplateEmail } from "../_shared/transactional-email-templates/send-email.ts";

const supabaseAdmin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

function getWebhookSecret(env: StripeEnv): string {
  const key = env === "sandbox" ? "PAYMENTS_SANDBOX_WEBHOOK_SECRET" : "PAYMENTS_LIVE_WEBHOOK_SECRET";
  const v = Deno.env.get(key);
  if (!v) throw new Error(`${key} not configured`);
  return v;
}

async function logEmail(row: Record<string, unknown>) {
  const { error } = await supabaseAdmin.from("email_send_log").insert(row);
  if (error) console.error("email_send_log write failed", { code: error.code, message: error.message });
}

async function sendTransactionalEmail(
  templateName: string,
  recipientEmail: string,
  idempotencyKey: string,
  templateData: Record<string, unknown>,
) {
  const base = { message_id: null, template_name: templateName, recipient_email: recipientEmail };
  try {
    const result = await sendTemplateEmail(templateName, recipientEmail, { idempotencyKey, templateData });
    await logEmail({ ...base, status: result.sent ? "sent" : "suppressed" });
  } catch (e) {
    console.error(`email ${templateName} failed:`, e);
    await logEmail({ ...base, status: "failed", error_message: String((e as Error)?.message ?? e).slice(0, 1000) });
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const url = new URL(req.url);
  const envParam = url.searchParams.get("env");
  const env: StripeEnv = envParam === "live" ? "live" : "sandbox";

  const sig = req.headers.get("stripe-signature");
  if (!sig) return new Response("Missing signature", { status: 400 });

  const rawBody = await req.text();
  const stripe = createStripeClient(env);

  let event;
  try {
    event = await stripe.webhooks.constructEventAsync(rawBody, sig, getWebhookSecret(env));
  } catch (err) {
    console.error("signature verification failed:", err);
    return new Response("Invalid signature", { status: 400 });
  }

  try {
    if (event.type === "checkout.session.completed") {
      // deno-lint-ignore no-explicit-any
      const session = event.data.object as any;
      const meta = (session.metadata ?? {}) as Record<string, string>;
      const workshopSlug = meta.workshop_slug || meta.workshop || "ai-chief-of-staff-geneva-2026-07-11";

      const customerEmail: string =
        session.customer_details?.email || session.customer_email || meta.email || "";

      const piId = typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?.id ?? null;
      const customerId = typeof session.customer === "string"
        ? session.customer
        : session.customer?.id ?? null;

      const { error: insertErr } = await supabaseAdmin
        .from("workshop_bookings")
        .upsert(
          {
            workshop_slug: workshopSlug,
            environment: env,
            status: "paid",
            stripe_session_id: session.id,
            stripe_payment_intent_id: piId,
            stripe_customer_id: customerId,
            amount_total: session.amount_total ?? 0,
            currency: (session.currency ?? "chf").toLowerCase(),
            customer_email: customerEmail,
            full_name: meta.fullName ?? null,
            phone: meta.phone ?? null,
            job_title: meta.jobTitle ?? null,
            industry: meta.industry ?? null,
            company_name: meta.companyName ?? null,
            vat_number: meta.vatNumber ?? null,
            billing_address: meta.billing_address ?? null,
            current_ai_tools: meta.currentAiTools ?? null,
            workflows_to_improve: meta.workflowsToImprove ?? null,
            biggest_frustration: meta.biggestFrustration ?? null,
            dietary_requirements: meta.dietaryRequirements ?? null,
            referral_source: meta.referralSource ?? null,
            metadata: meta,
          },
          { onConflict: "stripe_session_id", ignoreDuplicates: false },
        );

      if (insertErr) {
        console.error("workshop_bookings insert failed:", insertErr);
        // Still return 200 so Stripe doesn't retry forever on a DB issue we can't recover from.
      }

      // Confirmation to the buyer.
      if (customerEmail) {
        await sendTransactionalEmail(
          "workshop-booking-confirmation",
          customerEmail,
          `workshop-confirmation-${session.id}`,
          {
            fullName: meta.fullName || "",
            workshopName: meta.workshopTitle || "AI Chief of Staff Workshop",
            workshopDate: meta.sessions || meta.workshopSchedule || "Saturday, July 11th, 2026",
            workshopLocation: meta.workshopLocation || "Geneva, Switzerland",
            amountFormatted: formatAmount(session.amount_total, session.currency),
            sessionId: session.id,
          },
        );
      }

      // Admin notification — only on real payment, not on form submit.
      await sendTransactionalEmail(
        "workshop-booking-admin-notification",
        "traidupp@gmail.com",
        `workshop-admin-${session.id}`,
        {
          fullName: meta.fullName || "(no name)",
          email: customerEmail,
          phone: meta.phone || "—",
          jobTitle: meta.jobTitle || "—",
          industry: meta.industry || "—",
          companyName: meta.companyName || "—",
          vatNumber: meta.vatNumber || "—",
          billingAddress: meta.billing_address || "—",
          currentAiTools: meta.currentAiTools || "—",
          workflowsToImprove: meta.workflowsToImprove || "—",
          biggestFrustration: meta.biggestFrustration || "—",
          dietaryRequirements: meta.dietaryRequirements || "—",
          referralSource: meta.referralSource || "—",
          amountFormatted: formatAmount(session.amount_total, session.currency),
          environment: env,
          sessionId: session.id,
        },
      );
      // Gmail notification to the organiser with the full booking, incl. sessions.
      try {
        const rows: [string, string][] = [
          ["Name", meta.fullName || "(no name)"],
          ["Email", customerEmail || "—"],
          ["Phone", meta.phone || "—"],
          ["Sessions", (meta.sessions || "—").split(" | ").join("\n")],
          ["Amount", formatAmount(session.amount_total, session.currency)],
          ["Workshop", workshopSlug],
          ["Environment", env],
          ["Stripe session", session.id],
        ];
        if (meta.jobTitle) rows.push(["Job title", meta.jobTitle]);
        if (meta.industry) rows.push(["Industry", meta.industry]);
        if (meta.companyName) rows.push(["Company", meta.companyName]);
        if (meta.vatNumber) rows.push(["VAT number", meta.vatNumber]);
        if (meta.dietaryRequirements) rows.push(["Dietary", meta.dietaryRequirements]);
        if (meta.referralSource) rows.push(["Heard via", meta.referralSource]);
        if (meta.currentAiTools) rows.push(["AI tools", meta.currentAiTools]);
        if (meta.workflowsToImprove) rows.push(["Workflows", meta.workflowsToImprove]);
        if (meta.biggestFrustration) rows.push(["Frustration", meta.biggestFrustration]);

        const { error: gmailErr } = await supabaseAdmin.functions.invoke(
          "send-booking-notification-gmail",
          {
            body: {
              subject: `New paid booking — ${meta.fullName || customerEmail || "unknown"}`,
              workshopTitle: meta.workshopTitle || workshopSlug,
              email: customerEmail,
              rows,
            },
          },
        );
        if (gmailErr) console.error("gmail booking notification failed:", gmailErr);
      } catch (e) {
        console.error("gmail booking notification threw:", e);
      }
    } else if (event.type === "charge.refunded" || event.type === "charge.refund.updated") {
      // deno-lint-ignore no-explicit-any
      const charge = event.data.object as any;
      const piId: string | null = typeof charge.payment_intent === "string"
        ? charge.payment_intent
        : charge.payment_intent?.id ?? null;
      if (piId) {
        const fullyRefunded = charge.refunded === true || (charge.amount_refunded ?? 0) >= (charge.amount ?? 0);
        const newStatus = fullyRefunded ? "refunded" : "partially_refunded";
        const { error: updErr } = await supabaseAdmin
          .from("workshop_bookings")
          .update({ status: newStatus })
          .eq("stripe_payment_intent_id", piId)
          .eq("environment", env);
        if (updErr) console.error("refund update failed:", updErr);
      }
    } else if (event.type === "payment_intent.payment_failed") {
      // deno-lint-ignore no-explicit-any
      const pi = event.data.object as any;
      const { error: updErr } = await supabaseAdmin
        .from("workshop_bookings")
        .update({ status: "failed" })
        .eq("stripe_payment_intent_id", pi.id)
        .eq("environment", env)
        .neq("status", "paid");
      if (updErr) console.error("payment_failed update failed:", updErr);
    } else {
      console.log("unhandled stripe event:", event.type);
    }


    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("webhook handler error:", err);
    return new Response(JSON.stringify({ error: "Webhook handler failed" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});

function formatAmount(amount: number | null | undefined, currency: string | null | undefined): string {
  if (typeof amount !== "number") return "—";
  const c = (currency ?? "chf").toUpperCase();
  return `${c} ${(amount / 100).toFixed(2)}`;
}
