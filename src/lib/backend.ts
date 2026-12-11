/**
 * Hands a website enquiry to the SylphCorps backend (the same endpoint the
 * portfolio uses). The backend emails the inbox and sends the visitor an
 * automatic reply.
 *
 * Server-only settings (never NEXT_PUBLIC_), read from the process environment
 * or the shared file loaded by load-shared-env.mjs:
 *   NEWS_API_KEY  – key for the backend API
 *   API_BASE_URL  – optional, defaults to https://api.sylphcorpsmedia.com/api
 */
const API_BASE_URL = process.env.API_BASE_URL || "https://api.sylphcorpsmedia.com/api";

export function isBackendConfigured() {
  return Boolean(process.env.NEWS_API_KEY);
}

export type ForwardResult = { ok: true } | { ok: false; status: number };

export async function forwardToBackend(input: {
  name: string;
  email: string;
  phone?: string;
  message: string;
}): Promise<ForwardResult> {
  try {
    const res = await fetch(`${API_BASE_URL.replace(/\/$/, "")}/v1/contact`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-API-KEY": process.env.NEWS_API_KEY ?? "",
      },
      body: JSON.stringify({ name: input.name, email: input.email, phone: input.phone ?? "", message: input.message }),
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
    return res.ok ? { ok: true } : { ok: false, status: res.status };
  } catch (err) {
    console.error("[contact] backend request failed:", err);
    return { ok: false, status: 0 };
  }
}
