// The AI designer behind studio.html.
//
//   GET   says whether the designer is switched on, so the page can fall back
//         to its own picture mixer when it is not.
//   POST  {pictures, ask, current} -> one design as JSON.
//
// It costs money per design and anyone can reach it, so: production stays off
// until AI_WRAP=on is set, requests must come from our own page, sizes are
// capped, and each visitor gets a few designs an hour. The visitor limit lives
// in memory, so it slows abuse down but is not a spending cap. The cap is a
// budget on this project in Vercel AI Gateway; set one before switching on.
//
// On Vercel the gateway accepts the deployment's own identity token, so there
// is no key to store. Never log the request: it holds customers' pictures.
import { BLENDS, brief } from "./brief";

export const maxDuration = 180;
export const dynamic = "force-dynamic";

const GATEWAY = process.env.AI_WRAP_GATEWAY || "https://ai-gateway.vercel.sh/v1";
const MODEL = process.env.AI_WRAP_MODEL || "anthropic/claude-sonnet-5.6";
const MAX_BODY = 4_000_000;
const MAX_PICTURES = 6;
const HOUR = 3_600_000;
const PER_VISITOR = 12;
const PER_INSTANCE = 120;

const isOn = () =>
  process.env.AI_WRAP === "on" ||
  (process.env.AI_WRAP !== "off" && process.env.VERCEL_ENV === "preview");

const reply = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

const seen = new Map<string, number[]>();
function allowed(who: string) {
  const now = Date.now();
  for (const [key, times] of seen) {
    const recent = times.filter((t) => now - t < HOUR);
    if (recent.length) seen.set(key, recent);
    else seen.delete(key);
  }
  const mine = seen.get(who) ?? [];
  let all = 0;
  for (const times of seen.values()) all += times.length;
  if (mine.length >= PER_VISITOR || all >= PER_INSTANCE) return false;
  seen.set(who, [...mine, now]);
  return true;
}

function sameOrigin(req: Request) {
  try {
    return new URL(req.headers.get("origin") ?? "").host === req.headers.get("host");
  } catch {
    return false;
  }
}

const text = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
const colour = (v: unknown, or: string) =>
  typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v.trim()) ? v.trim() : or;
const number = (v: unknown, lo: number, hi: number, or: number) => {
  const n = Number(v);
  return v !== null && Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : or;
};

// Keep only what the page knows how to draw. The page filters the SVG itself.
function tidy(raw: any) {
  if (!raw || typeof raw !== "object") return null;
  const pictures = (Array.isArray(raw.pictures) ? raw.pictures : []).slice(0, 12).map((p: any) => {
    const crop = Array.isArray(p?.crop) ? p.crop : [];
    return {
      picture: Math.round(number(p?.picture, 1, MAX_PICTURES, 1)),
      crop: [number(crop[0], 0, 0.95, 0), number(crop[1], 0, 0.95, 0), number(crop[2], 0.05, 1, 1), number(crop[3], 0.05, 1, 1)],
      x: number(p?.x, -800, 2576, 0),
      y: number(p?.y, -800, 1441, 0),
      w: number(p?.w, 40, 3000, 600),
      h: number(p?.h, 40, 2000, 400),
      rotate: number(p?.rotate, -180, 180, 0),
      opacity: number(p?.opacity, 0.05, 1, 1),
      blend: BLENDS.includes(p?.blend) ? p.blend : "source-over",
      feather: number(p?.feather, 0, 0.5, 0.12),
    };
  });
  const design = {
    note: text(raw.note, 160),
    base: colour(raw.base, "#101014"),
    accent: colour(raw.accent, "#d91f33"),
    svg: text(raw.svg, 40_000),
    pictures,
    svg_over: text(raw.svg_over, 40_000),
  };
  return design.svg || design.svg_over || pictures.length ? design : null;
}

function readJson(s: string) {
  const a = s.indexOf("{");
  const b = s.lastIndexOf("}");
  if (a < 0 || b < a) return null;
  try {
    return JSON.parse(s.slice(a, b + 1));
  } catch {
    return null;
  }
}

export function GET() {
  return reply({ on: isOn() });
}

export async function POST(req: Request) {
  if (!isOn()) return reply({ error: "off" }, 503);
  if (!sameOrigin(req)) return reply({ error: "forbidden" }, 403);

  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY) return reply({ error: "too_large" }, 413);
  const body = await req.text();
  if (body.length > MAX_BODY) return reply({ error: "too_large" }, 413);
  let input: any;
  try {
    input = JSON.parse(body);
  } catch {
    return reply({ error: "bad_request" }, 400);
  }

  const pictures: unknown[] = Array.isArray(input?.pictures) ? input.pictures : [];
  const ask = text(input?.ask, 300).trim();
  const current = input?.current ? tidy(input.current) : null;
  if (
    pictures.length > MAX_PICTURES ||
    !pictures.every((p) => typeof p === "string" && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(p)) ||
    (!pictures.length && !ask)
  ) return reply({ error: "bad_request" }, 400);

  const token =
    process.env.AI_GATEWAY_API_KEY || req.headers.get("x-vercel-oidc-token") || process.env.VERCEL_OIDC_TOKEN;
  if (!token) return reply({ error: "off" }, 503);

  const who = req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (!allowed(who)) return reply({ error: "busy" }, 429);

  try {
    const res = await fetch(GATEWAY + "/chat/completions", {
      method: "POST",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(170_000),
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 20_000,
        reasoning: { effort: "low" },
        messages: [
          {
            role: "user",
            content: [
              ...pictures.map((url) => ({ type: "image_url", image_url: { url } })),
              { type: "text", text: brief(pictures.length, ask, current) },
            ],
          },
        ],
      }),
    });
    if (!res.ok) {
      const why = await res.json().catch(() => null);
      console.error("wrap designer: gateway refused", res.status, text(why?.error?.type, 60));
      return reply({ error: res.status === 429 || res.status === 402 ? "busy" : "failed" }, res.status === 429 || res.status === 402 ? 429 : 502);
    }
    const out = await res.json();
    const design = tidy(readJson(text(out?.choices?.[0]?.message?.content, 120_000)));
    if (!design) {
      console.error("wrap designer: unusable reply", text(out?.choices?.[0]?.finish_reason, 30));
      return reply({ error: "failed" }, 502);
    }
    return reply({ design });
  } catch (e) {
    console.error("wrap designer: no reply", e instanceof Error ? e.name : "unknown");
    return reply({ error: "failed" }, 502);
  }
}
