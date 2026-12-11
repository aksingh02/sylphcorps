import { NextResponse, type NextRequest } from "next/server";
import { normalize, validate } from "@/lib/contact";
import { forwardToBackend, isBackendConfigured } from "@/lib/backend";

/**
 * Contact endpoint.
 *
 * Checks and cleans the enquiry here, then hands it to the SylphCorps backend
 * (see src/lib/backend.ts), which emails the inbox and replies to the visitor.
 * Without NEWS_API_KEY the endpoint answers 503 and the form tells the visitor
 * to email directly — it never pretends a message was sent.
 */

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

function json(status: number, body: Record<string, unknown>) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: NextRequest) {
  // Same-origin check: reject cross-site form posts.
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) {
    return json(403, { ok: false, error: "forbidden" });
  }

  if (!req.headers.get("content-type")?.includes("application/json")) {
    return json(415, { ok: false, error: "unsupported_media_type" });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  if (rateLimited(ip)) return json(429, { ok: false, error: "rate_limited" });

  let raw: Record<string, unknown>;
  try {
    const text = await req.text();
    if (text.length > 20_000) return json(413, { ok: false, error: "too_large" });
    raw = JSON.parse(text);
  } catch {
    return json(400, { ok: false, error: "invalid_json" });
  }

  // Spam traps: hidden honeypot field and a minimum time-to-fill.
  const startedAt = Number(raw.startedAt);
  const honeypot = typeof raw.website === "string" && raw.website.trim() !== "";
  const tooFast = !Number.isFinite(startedAt) || Date.now() - startedAt < MIN_FILL_MS;
  if (honeypot || tooFast) {
    // Respond like a rejection without revealing which trap fired.
    return json(400, { ok: false, error: "rejected" });
  }

  const input = normalize(raw);
  const errors = validate(input);
  if (Object.keys(errors).length) return json(422, { ok: false, error: "invalid", fields: errors });

  if (!isBackendConfigured()) {
    console.error("[contact] NEWS_API_KEY is not set; message not sent");
    return json(503, { ok: false, error: "not_configured" });
  }

  const site = "sylphcorps.com";
  const result = await forwardToBackend({
    name: input.name,
    email: input.email,
    message: `Website: ${site}\nHow they'd like to help: ${input.interest}\n\n${input.message}`,
  });
  if (!result.ok) {
    console.error(`[contact] backend could not deliver the enquiry (status ${result.status})`);
    return json(result.status === 429 ? 429 : 502, { ok: false, error: result.status === 429 ? "rate_limited" : "delivery_failed" });
  }

  return json(200, { ok: true });
}
