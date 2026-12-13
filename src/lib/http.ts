/**
 * Shared request guards for the public API routes (/api/contact, /api/chat).
 * Keeps origin checks, client-IP handling and JSON responses in one place.
 */
import { createHash } from "node:crypto";

export function json(status: number, body: Record<string, unknown>, extra?: Record<string, string>) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...extra } });
}

/** Browsers always send Origin on fetch POSTs; it must match the host serving the route. */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return Boolean(host) && new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** On Vercel the first X-Forwarded-For entry is set by the platform, not the client. */
export function clientIp(request: Request): string | undefined {
  const fwd = request.headers.get("x-forwarded-for");
  const ip = fwd?.split(",")[0]?.trim() || request.headers.get("x-real-ip")?.trim();
  return ip || undefined;
}

/** Salted hash so rate-limit keys never contain a raw IP address. */
export function hashIp(ip: string | undefined): string {
  const salt = process.env.RATE_LIMIT_SALT ?? "portfolio-contact";
  return createHash("sha256").update(`${salt}:${ip ?? "unknown"}`).digest("hex").slice(0, 32);
}

export type JsonBody =
  | { ok: true; body: Record<string, unknown> }
  | { ok: false; response: Response };

/** Same-origin + JSON content type + size cap + parse. Returns a ready error response on failure. */
export async function readJsonBody(request: Request, maxBytes: number): Promise<JsonBody> {
  if (!isSameOrigin(request)) return { ok: false, response: json(403, { ok: false, error: "forbidden" }) };

  const type = request.headers.get("content-type") ?? "";
  if (!type.toLowerCase().startsWith("application/json"))
    return { ok: false, response: json(415, { ok: false, error: "unsupported_type" }) };

  if (Number(request.headers.get("content-length") ?? "0") > maxBytes)
    return { ok: false, response: json(413, { ok: false, error: "too_large" }) };

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return { ok: false, response: json(400, { ok: false, error: "bad_request" }) };
  }
  if (new TextEncoder().encode(raw).byteLength > maxBytes)
    return { ok: false, response: json(413, { ok: false, error: "too_large" }) };

  try {
    const parsed: unknown = JSON.parse(raw);
    const body = (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed) ? parsed : {}) as Record<
      string,
      unknown
    >;
    return { ok: true, body };
  } catch {
    return { ok: false, response: json(400, { ok: false, error: "bad_request" }) };
  }
}
