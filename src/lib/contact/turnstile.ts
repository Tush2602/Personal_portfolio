/**
 * CONTACT FORM — Cloudflare Turnstile server-side verification.
 *
 * The browser widget only produces a token; this call is what actually proves
 * a human passed the challenge. Tokens are single-use and expire after 5 min.
 * Server-only: TURNSTILE_SECRET_KEY must never reach the browser.
 */

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/**
 * Enforced only when BOTH keys exist: the public site key renders the widget in
 * the browser, the secret verifies its token. One without the other would make
 * every submission fail, so a half-finished setup leaves the check off.
 */
export function turnstileEnabled(): boolean {
  return Boolean(process.env.TURNSTILE_SECRET_KEY && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
}

export async function verifyTurnstile(token: string, remoteIp?: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return false; // deny by default — callers check turnstileEnabled() first
  if (!token || token.length > 2048) return false;

  const body = new URLSearchParams({ secret, response: token });
  if (remoteIp) body.set("remoteip", remoteIp);

  try {
    const res = await fetch(VERIFY_URL, {
      method: "POST",
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return false;
    const out = (await res.json()) as { success?: boolean };
    return out.success === true;
  } catch {
    return false;
  }
}
