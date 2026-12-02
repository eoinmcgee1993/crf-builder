import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const MAX_BODY_CHARS = 250_000;
const FX_USD_PER_THB = 1 / 32.8;
const BASE_PRICES: Record<string, number> = {
  "MX Race Jersey": 129000,
  "MX Race Pants": 289000,
  "BMX Race Jersey": 109000,
  "Adventure Shirt": 149000,
};
const TIERS = [
  { min: 1, mult: 1.00 },
  { min: 5, mult: 0.92 },
  { min: 10, mult: 0.84 },
  { min: 20, mult: 0.75 },
  { min: 50, mult: 0.68 },
];

function json(body: unknown, status = 200, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store", ...extra },
  });
}

function getClientIp(req: Request): string {
  return (
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-nf-client-connection-ip") ||
    req.headers.get("x-real-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  ).trim().slice(0, 100);
}

async function hashIp(ip: string, secret: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret + ":" + ip));
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function validEmail(value: string): boolean {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function safeJsonSize(value: unknown, maxChars: number): boolean {
  try {
    return JSON.stringify(value).length <= maxChars;
  } catch {
    return false;
  }
}

async function takeRateLimit(admin: any, ip: string, serviceKey: string) {
  const ipHash = await hashIp(ip, serviceKey);
  const { data, error } = await admin.rpc("consume_crf_order_rate_limit", {
    p_ip_hash: ipHash,
    p_limit: 3,
    p_window_seconds: 3600,
  });
  if (error) throw new Error("Rate limiter unavailable");
  const row = Array.isArray(data) ? data[0] : data;
  return row as { allowed: boolean; retry_after_seconds: number } | null;
}

function calculateUnitPrice(garment: string, count: number): number {
  const base = BASE_PRICES[garment];
  const tier = [...TIERS].reverse().find((item) => count >= item.min) ?? TIERS[0];
  return Math.round(base * tier.mult / 100) * 100;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const raw = await req.text();
    if (raw.length > MAX_BODY_CHARS) return json({ error: "Order details are too large." }, 413);
    const body = JSON.parse(raw);

    const garment = String(body.garment ?? "").trim();
    const customerName = String(body.customer_name ?? "").trim();
    const customerEmail = String(body.customer_email ?? "").trim().toLowerCase();
    const clubName = String(body.club_name ?? "").trim();
    const notes = String(body.notes ?? "").trim();
    const unitCount = Number(body.unit_count);
    const zones = body.zones ?? {};
    const rosterInput = Array.isArray(body.roster) ? body.roster : [];
    const shippingAddress = body.shipping_address && typeof body.shipping_address === "object" && !Array.isArray(body.shipping_address)
      ? body.shipping_address
      : null;

    if (!Object.prototype.hasOwnProperty.call(BASE_PRICES, garment)) return json({ error: "Choose a valid garment." }, 400);
    if (!Number.isInteger(unitCount) || unitCount < 1 || unitCount > 100) return json({ error: "Order quantity must be between 1 and 100." }, 400);
    if (customerName.length < 2 || customerName.length > 100) return json({ error: "Enter a valid customer name." }, 400);
    if (!validEmail(customerEmail)) return json({ error: "Enter a valid email address." }, 400);
    if (clubName.length > 120 || notes.length > 2000) return json({ error: "Some order details are too long." }, 400);
    if (!safeJsonSize(zones, 100_000) || !safeJsonSize(rosterInput, 100_000) || !safeJsonSize(shippingAddress, 5_000)) {
      return json({ error: "Order artwork or roster details are too large." }, 400);
    }

    const roster = rosterInput.slice(0, 100).map((row: Record<string, unknown>) => ({
      name: String(row.name ?? "").trim().slice(0, 60),
      number: String(row.number ?? "").trim().slice(0, 10),
      size: String(row.size ?? "").trim().slice(0, 8),
      qty: Math.max(1, Math.min(100, Math.trunc(Number(row.qty) || 1))),
    }));
    const unitPrice = calculateUnitPrice(garment, unitCount);
    const total = unitPrice * unitCount;

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    if (!supabaseUrl || !serviceKey) return json({ error: "Order service is not configured." }, 503);
    const admin = createClient(supabaseUrl, serviceKey);

    const rate = await takeRateLimit(admin, getClientIp(req), serviceKey);
    if (!rate?.allowed) {
      return json({ error: "Too many order attempts. Please try again later." }, 429, {
        "Retry-After": String(rate?.retry_after_seconds ?? 3600),
      });
    }

    const orderId = "CRFA-" + crypto.randomUUID().replace(/-/g, "").toUpperCase();
    const approvalToken = crypto.randomUUID();
    const downloadToken = crypto.randomUUID();

    const { error: insertError } = await admin.from("crf_apparel_orders").insert({
      id: orderId,
      garment,
      club_name: clubName || null,
      customer_name: customerName,
      customer_email: customerEmail,
      unit_count: unitCount,
      unit_price_cents: unitPrice,
      total_cents: total,
      currency: "THB",
      fx_usd_per_thb: FX_USD_PER_THB,
      notes: notes || null,
      shipping_address: shippingAddress,
      zones,
      roster,
      approval_token: approvalToken,
      download_token: downloadToken,
      payment_status: "unpaid",
      artwork_status: "pending",
      paid_at: null,
      stripe_session_id: null,
      stripe_payment_intent: null,
    });
    if (insertError) {
      console.error("CRF apparel order insert failed:", insertError.message);
      return json({ error: "Could not create the order. Please try again." }, 500);
    }

    let notificationSent = false;
    try {
      const notifyResponse = await fetch(supabaseUrl + "/functions/v1/apparel-notify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": serviceKey,
          "Authorization": "Bearer " + serviceKey,
        },
        body: JSON.stringify({ order_id: orderId, token: approvalToken }),
        signal: AbortSignal.timeout(8000),
      });
      if (notifyResponse.ok) {
        const notifyData = await notifyResponse.json();
        notificationSent = notifyData?.sent === true;
      }
    } catch (error) {
      console.warn("Apparel notification was not sent:", error instanceof Error ? error.message : "unknown error");
    }

    return json({
      order_id: orderId,
      approval_token: approvalToken,
      download_token: downloadToken,
      unit_price_cents: unitPrice,
      total_cents: total,
      currency: "THB",
      fx_usd_per_thb: FX_USD_PER_THB,
      notification_sent: notificationSent,
    });
  } catch (error) {
    console.error("create-apparel-order failed:", error instanceof Error ? error.message : "unknown error");
    return json({ error: "Could not create this order. Please try again." }, 400);
  }
});
