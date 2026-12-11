import { NextResponse, type NextRequest } from "next/server";
import { normalizeTech, validateTech } from "@/lib/tech-contact";
import { forwardToBackend, isBackendConfigured } from "@/lib/backend";

/**
 * Contact endpoint for the SYLPHCORPS TECHNOLOGIES site.
 *
 * tech.sylphcorps.com is static (GitHub Pages), so its form posts here across
 * origins. Only that site's origin is allowed (plus localhost while
 * developing). The enquiry is checked, then handed to the SylphCorps backend
 * with the server-only NEWS_API_KEY, which never reaches the browser.
 */

const ALLOWED_ORIGINS = new Set(["https://tech.sylphcorps.com"]);
const DEV_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const MIN_FILL_MS = 3000;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

function allowedOrigin(origin: string | null) {
  if (!origin) return null;
  if (ALLOWED_ORIGINS.has(origin)) return origin;
  if (process.env.NODE_ENV !== "production" && DEV_ORIGIN.test(origin)) return origin;
  return null;
}

function corsHeaders(origin: string | null): Record<string, string> {
  const headers: Record<string, string> = { Vary: "Origin" };
  if (origin) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Methods"] = "POST, OPTIONS";
    headers["Access-Control-Allow-Headers"] = "Content-Type";
    headers["Access-Control-Max-Age"] = "86400";
  }
  return headers;
}

function json(status: number, body: Record<string, unknown>, origin: string | null) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", ...corsHeaders(origin) } });
}

export function OPTIONS(req: NextRequest) {
  const origin = allowedOrigin(req.headers.get("origin"));
  return new NextResponse(null, { status: origin ? 204 : 403, headers: corsHeaders(origin) });
}

export async function POST(req: NextRequest) {
  const origin = allowedOrigin(req.headers.get("origin"));
  if (!origin) return json(403, { ok: false, error: "forbidden" }, null);

  if (!req.headers.get("content-type")?.includes("application/json")) {
    return json(415, { ok: false, error: "unsupported_media_type" }, origin);
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  if (rateLimited(ip)) return json(429, { ok: false, error: "rate_limited" }, origin);

  let raw: Record<string, unknown>;
  try {
    const text = await req.text();
    if (text.length > 20_000) return json(413, { ok: false, error: "too_large" }, origin);
    raw = JSON.parse(text);
  } catch {
    return json(400, { ok: false, error: "invalid_json" }, origin);
  }

  // Spam traps: hidden honeypot field and a minimum time-to-fill.
  const startedAt = Number(raw.startedAt);
  const honeypot = typeof raw.website === "string" && raw.website.trim() !== "";
  const tooFast = !Number.isFinite(startedAt) || Date.now() - startedAt < MIN_FILL_MS;
  if (honeypot || tooFast) return json(400, { ok: false, error: "rejected" }, origin);

  const input = normalizeTech(raw);
  const errors = validateTech(input);
  if (Object.keys(errors).length) return json(422, { ok: false, error: "invalid", fields: errors }, origin);

  if (!isBackendConfigured()) {
    console.error("[contact/tech] NEWS_API_KEY is not set; message not sent");
    return json(503, { ok: false, error: "not_configured" }, origin);
  }

  const result = await forwardToBackend({
    name: input.name,
    email: input.email,
    message: `Website: tech.sylphcorps.com\nCompany: ${input.company || "—"}\nProject type: ${input.projectType}\nBudget: ${input.budget || "—"}\n\n${input.description}`,
  });
  if (!result.ok) {
    console.error(`[contact/tech] backend could not deliver the enquiry (status ${result.status})`);
    const limited = result.status === 429;
    return json(limited ? 429 : 502, { ok: false, error: limited ? "rate_limited" : "delivery_failed" }, origin);
  }

  return json(200, { ok: true }, origin);
}
