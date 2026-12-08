import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { type StripeEnv, createStripeClient } from "../_shared/stripe.ts";

interface RequestBody {
  priceId?: string;
  priceIds?: string[];
  environment: StripeEnv;
  returnUrl: string;
  customerEmail?: string;
  customerName?: string;
  customerPhone?: string;
  billingAddress?: string;
  workshopSlug?: string;
  seatLimit?: number;
  discountCode?: string;
  metadata?: Record<string, string>;
}

// Discount codes resolved server-side. Maps code -> final amount (in minor units)
// for the given priceId. Tax-inclusive. Keep this list short and explicit.
const DISCOUNT_CODES: Record<string, { priceId: string; amount: number; currency: string }> = {
  SPECIAL30: {
    priceId: "workshop_ai_chief_of_staff_early_bird",
    amount: 50_000,
    currency: "chf",
  },
};

// Percentage discount codes, limited to price lookup keys with a given prefix.
const PERCENT_CODES: Record<string, { percent: number; pricePrefix: string }> = {
  FRIENDS30: { percent: 30, pricePrefix: "workshop_cos_agents_" },
  SWISSAI40: { percent: 40, pricePrefix: "workshop_cos_agents_" },
};

const KNOWN_PRICE_DEFINITIONS: Record<string, {
  productId: string;
  productName: string;
  productDescription: string;
  amount: number;
  currency: string;
  taxCode: string;
}> = {
  workshop_ai_chief_of_staff_early_bird: {
    productId: "ai_chief_of_staff_workshop",
    productName: "AI Chief of Staff Workshop",
    productDescription: "Early-bird seat for the AI Chief of Staff workshop.",
    amount: 80_000,
    currency: "chf",
    taxCode: "txcd_99999999",
  },
  workshop_cos_agents_s1: {
    productId: "cos_agents_session_1",
    productName: "Chief of Staff Agents — Session 1: Stop Drowning in Your Inbox",
    productDescription: "Sunday 11 October 2026, Geneva. 3-hour hands-on session.",
    amount: 8_500,
    currency: "chf",
    taxCode: "txcd_99999999",
  },
  workshop_cos_agents_s2: {
    productId: "cos_agents_session_2",
    productName: "Chief of Staff Agents — Session 2: Widen Your Reach",
    productDescription: "Sunday 18 October 2026, Geneva. 3-hour hands-on session.",
    amount: 8_500,
    currency: "chf",
    taxCode: "txcd_99999999",
  },
  workshop_cos_agents_s3: {
    productId: "cos_agents_session_3",
    productName: "Chief of Staff Agents — Session 3: Never Walk into a Meeting Blind",
    productDescription: "Sunday 25 October 2026, Geneva. 3-hour hands-on session.",
    amount: 8_500,
    currency: "chf",
    taxCode: "txcd_99999999",
  },
  workshop_cos_agents_s4: {
    productId: "cos_agents_session_4",
    productName: "Chief of Staff Agents — Session 4: Time to Stop AI Slop",
    productDescription: "Sunday 1 November 2026, Geneva. 3-hour hands-on session.",
    amount: 8_500,
    currency: "chf",
    taxCode: "txcd_99999999",
  },
  workshop_cos_agents_s5: {
    productId: "cos_agents_session_5",
    productName: "Chief of Staff Agents — Session 5: What Did I Even Get Done This Week?",
    productDescription: "Sunday 8 November 2026, Geneva. 3-hour hands-on session.",
    amount: 8_500,
    currency: "chf",
    taxCode: "txcd_99999999",
  },
  workshop_cos_agents_bundle_5: {
    productId: "cos_agents_bundle_5",
    productName: "Chief of Staff Agents — 5-Session Bundle",
    productDescription: "All five Sunday sessions, Geneva 2026. CHF 300 bundle.",
    amount: 30_000,
    currency: "chf",
    taxCode: "txcd_99999999",
  },
};

const supabaseAdmin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

// --- Ad-hoc in-memory IP rate limit: 5 requests per 60s per IP -------------
// Best-effort only: edge function instances are isolated, so this slows down
// obvious abuse but is not a strict global cap. Sufficient for a low-volume
// workshop checkout; replace with a shared store if traffic grows.
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 5;
const ipHits = new Map<string, number[]>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipHits.get(ip) ?? []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  // Opportunistic cleanup to bound memory.
  if (ipHits.size > 5000) {
    for (const [k, v] of ipHits) {
      if (!v.some((t) => now - t < RATE_LIMIT_WINDOW_MS)) ipHits.delete(k);
    }
  }
  return false;
}


/**
 * Resolve a price by lookup_key. If the price's tax_behavior is not "inclusive",
 * create a new price (same product, amount, currency, lookup_key) with
 * tax_behavior="inclusive" so CHF 800 is treated as VAT-inclusive at checkout.
 * Stripe transfers the lookup_key to the new price automatically.
 */
async function resolveInclusivePrice(
  stripe: ReturnType<typeof createStripeClient>,
  lookupKey: string,
) {
  const prices = await stripe.prices.list({ lookup_keys: [lookupKey], active: true });
  if (!prices.data.length) {
    const definition = KNOWN_PRICE_DEFINITIONS[lookupKey];
    if (!definition) throw new Error("Price not found");

    let productId = definition.productId;
    try {
      await stripe.products.retrieve(productId);
    } catch (_err) {
      const product = await stripe.products.create({
        id: definition.productId,
        name: definition.productName,
        description: definition.productDescription,
        tax_code: definition.taxCode,
      });
      productId = product.id;
    }

    return await stripe.prices.create({
      product: productId,
      unit_amount: definition.amount,
      currency: definition.currency,
      tax_behavior: "inclusive",
      lookup_key: lookupKey,
      nickname: definition.productName,
    });
  }
  let price = prices.data[0];

  if (price.tax_behavior !== "inclusive") {
    const productId = typeof price.product === "string" ? price.product : price.product.id;
    const recreated = await stripe.prices.create({
      product: productId,
      unit_amount: price.unit_amount ?? undefined,
      currency: price.currency,
      tax_behavior: "inclusive",
      lookup_key: lookupKey,
      transfer_lookup_key: true,
      nickname: price.nickname ?? undefined,
    });
    price = recreated;
  }

  // Keep the Stripe product name/description in sync with the catalog so
  // buyers always see the current session title and date at checkout.
  const definition = KNOWN_PRICE_DEFINITIONS[lookupKey];
  if (definition) {
    try {
      const productId = typeof price.product === "string" ? price.product : price.product.id;
      const product = await stripe.products.retrieve(productId);
      if (product.name !== definition.productName || product.description !== definition.productDescription) {
        await stripe.products.update(productId, {
          name: definition.productName,
          description: definition.productDescription,
        });
        await stripe.prices.update(price.id, { nickname: definition.productName });
      }
    } catch (syncErr) {
      console.error("product sync failed:", syncErr);
    }
  }
  return price;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("cf-connecting-ip") ||
    "unknown";
  if (rateLimited(ip)) {
    return new Response(
      JSON.stringify({ error: "Too many requests. Please wait a minute and try again." }),
      { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }

  try {

    const body = (await req.json()) as RequestBody;
    const {
      priceId,
      priceIds,
      environment,
      returnUrl,
      customerEmail,
      customerName,
      customerPhone,
      billingAddress,
      workshopSlug,
      seatLimit,
      discountCode,
      metadata,
    } = body;

    const requestedPrices = (priceIds && priceIds.length ? priceIds : priceId ? [priceId] : []);
    if (!requestedPrices.length) throw new Error("Invalid priceId");
    for (const p of requestedPrices) {
      if (!p || !/^[a-zA-Z0-9_-]+$/.test(p)) throw new Error("Invalid priceId");
    }
    if (environment !== "sandbox" && environment !== "live") throw new Error("Invalid environment");
    if (!returnUrl || typeof returnUrl !== "string") throw new Error("Invalid returnUrl");

    // ---- Server-side seat cap enforcement -----------------------------------
    if (workshopSlug && typeof seatLimit === "number" && seatLimit > 0) {
      const { data: countData, error: countErr } = await supabaseAdmin.rpc(
        "count_paid_workshop_bookings",
        { p_slug: workshopSlug, p_env: environment },
      );
      if (countErr) {
        console.error("seat count error:", countErr);
        throw new Error("Could not verify seat availability");
      }
      const sold = typeof countData === "number" ? countData : 0;
      if (sold >= seatLimit) {
        return new Response(
          JSON.stringify({
            error: "Sold out",
            soldOut: true,
            message: "This workshop is fully booked.",
          }),
          { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
    }

    const stripe = createStripeClient(environment);
    const stripePrices = [];
    for (const key of requestedPrices) {
      stripePrices.push(await resolveInclusivePrice(stripe, key));
    }
    const stripePrice = stripePrices[0];

    const productId = typeof stripePrice.product === "string"
      ? stripePrice.product
      : stripePrice.product.id;
    const product = await stripe.products.retrieve(productId);
    const productDescription = stripePrices.length > 1
      ? `${stripePrices.length} sessions — Chief of Staff Agents series`
      : product.name;

    // Truncate metadata values to Stripe's 500 char limit
    const safeMetadata: Record<string, string> = {};
    if (metadata) {
      for (const [k, v] of Object.entries(metadata)) {
        if (v == null) continue;
        safeMetadata[k] = String(v).slice(0, 500);
      }
    }
    if (workshopSlug) safeMetadata.workshop_slug = workshopSlug.slice(0, 200);
    if (billingAddress) safeMetadata.billing_address = billingAddress.slice(0, 500);

    // Apply discount code (server-side validated). If valid for this priceId,
    // override the line item with price_data at the discounted amount.
    const multiPrice = stripePrices.length > 1;
    const normalizedCode = discountCode?.trim().toUpperCase();
    const discount = normalizedCode ? DISCOUNT_CODES[normalizedCode] : undefined;
    const discountApplies = !multiPrice && discount && discount.priceId === priceId;
    const percentCode = normalizedCode ? PERCENT_CODES[normalizedCode] : undefined;
    // Percent codes apply to individual sessions only — the bundle price
    // (workshop_cos_agents_bundle_5) is already discounted and never reduced.
    const percentApplies = !!percentCode &&
      requestedPrices.every((k) =>
        k.startsWith(percentCode.pricePrefix) && k !== "workshop_cos_agents_bundle_5"
      );
    if (discountApplies || percentApplies) safeMetadata.discount_code = normalizedCode!;

    const lineItem = discountApplies
      ? {
          price_data: {
            currency: discount!.currency,
            product: productId,
            unit_amount: discount!.amount,
            tax_behavior: "inclusive" as const,
          },
          quantity: 1,
        }
      : percentApplies
      ? stripePrices.map((p) => ({
          price_data: {
            currency: p.currency,
            product: typeof p.product === "string" ? p.product : p.product.id,
            unit_amount: Math.round((p.unit_amount ?? 0) * (100 - percentCode!.percent) / 100),
            tax_behavior: "inclusive" as const,
          },
          quantity: 1,
        }))
      : stripePrices.map((p) => ({ price: p.id, quantity: 1 }));

    const session = await stripe.checkout.sessions.create({
      line_items: Array.isArray(lineItem) ? lineItem : [lineItem],
      mode: "payment",
      ui_mode: "embedded_page",
      return_url: returnUrl,
      // Force the direct card/wallet form (Card, Apple Pay, Google Pay)
      // and skip the Link sign-in prompt so users see the full payment
      // form immediately. Apple Pay / Google Pay are surfaced through
      // the "card" payment method automatically on eligible devices.
      payment_method_types: ["card"],
      ...(customerEmail && { customer_email: customerEmail }),
      payment_intent_data: { description: productDescription },
      // Issue a Stripe-hosted invoice with PDF for every paid session.
      invoice_creation: {
        enabled: true,
        invoice_data: {
          description: productDescription,
          metadata: safeMetadata,
        },
      },
      metadata: safeMetadata,
    });


    // Stash customer name/phone in PaymentIntent metadata too (for invoice quality).
    // We don't mutate the customer object here because managed_payments owns it.
    if (customerName || customerPhone) {
      try {
        const pi = typeof session.payment_intent === "string"
          ? session.payment_intent
          : session.payment_intent?.id;
        if (pi) {
          await stripe.paymentIntents.update(pi, {
            metadata: {
              ...(customerName && { customer_name: customerName.slice(0, 500) }),
              ...(customerPhone && { customer_phone: customerPhone.slice(0, 500) }),
            },
          });
        }
      } catch (e) {
        console.warn("paymentIntent metadata update failed (non-fatal):", e);
      }
    }

    return new Response(JSON.stringify({ clientSecret: session.client_secret }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (err) {
    console.error("create-checkout error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
