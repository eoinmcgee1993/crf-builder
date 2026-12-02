import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const MAX_REQUEST_CHARS = 2_500_000;
const MAX_SVG_BYTES = 2 * 1024 * 1024;
const ORDER_ID_RE = /^CRF-[0-9A-F]{8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{12}$/i;
const ALLOWED_MODEL = "Honda CRF250L (2007-2020)";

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

function safeSvg(value: string): boolean {
  const svg = value.trim();
  if (!svg || new TextEncoder().encode(svg).length > MAX_SVG_BYTES) return false;
  if (!/^<svg[\s>]/i.test(svg) && !/^<\?xml[^>]*>\s*<svg[\s>]/i.test(svg)) return false;
  return !/<script\b|<foreignObject\b|<iframe\b|<object\b|<embed\b|<!DOCTYPE|<!ENTITY|on[a-z]+\s*=|javascript:|data:text\/html|(?:href|xlink:href)\s*=\s*["']https?:/i.test(svg);
}

async function takeRateLimit(admin: any, ip: string, serviceKey: string) {
  const ipHash = await hashIp(ip, serviceKey);
  const { data, error } = await admin.rpc("consume_crf_order_rate_limit", {
    p_ip_hash: ipHash,
    p_limit: 5,
    p_window_seconds: 3600,
  });
  if (error) throw new Error("Rate limiter unavailable");
  const row = Array.isArray(data) ? data[0] : data;
  return row as { allowed: boolean; retry_after_seconds: number } | null;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const raw = await req.text();
    if (raw.length > MAX_REQUEST_CHARS) return json({ error: "Order payload is too large." }, 413);
    const body = JSON.parse(raw);

    const orderId = String(body.order_id ?? "").trim();
    const model = String(body.model ?? "").trim();
    const fulfilment = String(body.fulfilment ?? "").trim();
    const name = String(body.customer_name ?? "").trim();
    const email = String(body.customer_email ?? "").trim().toLowerCase();
    const notes = String(body.notes ?? "").trim();
    const zones = body.zones;
    const svg = String(body.svg ?? "");

    if (!ORDER_ID_RE.test(orderId)) return json({ error: "Invalid order reference." }, 400);
    if (model !== ALLOWED_MODEL || fulfilment !== "digital") return json({ error: "Unsupported order type." }, 400);
    if (name.length < 2 || name.length > 100) return json({ error: "Enter a valid customer name." }, 400);
    if (!validEmail(email)) return json({ error: "Enter a valid email address." }, 400);
    if (notes.length > 1000) return json({ error: "Order notes are too long." }, 400);
    if (!zones || typeof zones !== "object" || Array.isArray(zones) || JSON.stringify(zones).length > 100_000) {
      return json({ error: "Invalid design-zone data." }, 400);
    }
    if (!safeSvg(svg)) return json({ error: "The artwork file is invalid or contains unsupported content." }, 400);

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

    const downloadToken = crypto.randomUUID();
    const { error: orderError } = await admin.from("crf_orders").insert({
      id: orderId,
      model,
      fulfilment,
      customer_name: name,
      customer_email: email,
      notes: notes || null,
      zones,
      download_token: downloadToken,
      payment_status: "unpaid",
      paid_at: null,
      stripe_session_id: null,
      stripe_payment_intent: null,
    });
    if (orderError) {
      console.error("CRF kit order insert failed:", orderError.message);
      return json({ error: "Could not create the order. Please try again." }, 409);
    }

    const svgBytes = new TextEncoder().encode(svg).length;
    const { error: fileError } = await admin.from("crf_order_files").insert({
      order_id: orderId,
      svg,
      bytes: svgBytes,
    });
    if (fileError) {
      await admin.from("crf_orders").delete().eq("id", orderId);
      console.error("CRF kit file insert failed:", fileError.message);
      return json({ error: "Could not store the artwork file. Please try again." }, 500);
    }

    return json({ order_id: orderId, download_token: downloadToken });
  } catch (error) {
    console.error("create-kit-order failed:", error instanceof Error ? error.message : "unknown error");
    return json({ error: "Could not create this order. Please try again." }, 400);
  }
});
