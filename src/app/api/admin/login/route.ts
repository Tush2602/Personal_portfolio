/** GET /api/admin/login — start "Sign in with GitHub" (OAuth + PKCE + state). */
import { NextResponse } from "next/server";
import { clientIp, hashIp, json } from "@/lib/http";
import { checkLimits, getStore, type LimitRule } from "@/lib/rateLimit";
import { STATE_COOKIE, STATE_TTL_SEC, getAdminConfig, isSecureRequest, newOAuthState } from "@/lib/admin/auth";

const RULES: readonly LimitRule[] = [{ name: "admin-login-ip", scope: "visitor", limit: 10, windowSec: 60 * 60 }];

export async function GET(request: Request) {
  const cfg = getAdminConfig();
  if (!cfg) return json(503, { ok: false, error: "admin_not_configured" });

  try {
    const limit = await checkLimits(getStore().store, hashIp(clientIp(request)), RULES);
    if (!limit.ok) return json(429, { ok: false, error: "rate_limited" }, { "Retry-After": String(limit.retryAfterSec) });
  } catch {
    return json(503, { ok: false, error: "unavailable" });
  }

  const { state, verifier, challenge } = newOAuthState();
  const redirectUri = new URL("/api/admin/callback", request.url).toString();
  const authorize = new URL("https://github.com/login/oauth/authorize");
  authorize.searchParams.set("client_id", cfg.clientId);
  authorize.searchParams.set("redirect_uri", redirectUri);
  authorize.searchParams.set("state", state);
  authorize.searchParams.set("code_challenge", challenge);
  authorize.searchParams.set("code_challenge_method", "S256");
  authorize.searchParams.set("allow_signup", "false");
  // No scope: public profile (username) is all we read.

  const res = NextResponse.redirect(authorize, 302);
  res.headers.set("Cache-Control", "no-store");
  res.cookies.set(STATE_COOKIE, `${state}.${verifier}`, {
    httpOnly: true,
    secure: isSecureRequest(request),
    sameSite: "lax", // must survive the top-level redirect back from github.com
    path: "/api/admin",
    maxAge: STATE_TTL_SEC,
  });
  return res;
}
