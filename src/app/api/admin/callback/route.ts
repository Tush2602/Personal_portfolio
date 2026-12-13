/** GET /api/admin/callback — GitHub redirects here; verify state, check the account, start a session. */
import { NextResponse } from "next/server";
import { clientIp, hashIp } from "@/lib/http";
import { checkLimits, getStore, type LimitRule } from "@/lib/rateLimit";
import {
  SESSION_TTL_SEC,
  STATE_COOKIE,
  audit,
  createSession,
  getAdminConfig,
  githubLogin,
  isSecureRequest,
  safeEqual,
  sessionCookieName,
} from "@/lib/admin/auth";

const RULES: readonly LimitRule[] = [{ name: "admin-callback-ip", scope: "visitor", limit: 10, windowSec: 60 * 60 }];

function back(request: Request, query: string) {
  const res = NextResponse.redirect(new URL(`/admin${query}`, request.url), 303);
  res.headers.set("Cache-Control", "no-store");
  res.cookies.set(STATE_COOKIE, "", { path: "/api/admin", maxAge: 0 });
  return res;
}

export async function GET(request: Request) {
  const cfg = getAdminConfig();
  if (!cfg) return back(request, "");

  try {
    if (!(await checkLimits(getStore().store, hashIp(clientIp(request)), RULES)).ok) return back(request, "?error=rate");
  } catch {
    return back(request, "?error=failed");
  }

  const url = new URL(request.url);
  const code = url.searchParams.get("code") ?? "";
  const state = url.searchParams.get("state") ?? "";
  const stored = request.headers.get("cookie")?.match(new RegExp(`(?:^|;\\s*)${STATE_COOKIE}=([^;]+)`))?.[1] ?? "";
  const [expectedState, verifier] = decodeURIComponent(stored).split(".");

  if (!code || !state || !expectedState || !verifier || !safeEqual(state, expectedState)) {
    await audit("login_rejected", "invalid or expired state");
    return back(request, "?error=state");
  }

  let login: string;
  try {
    login = await githubLogin(cfg, code, verifier, new URL("/api/admin/callback", request.url).toString());
  } catch (err) {
    await audit("login_failed", err instanceof Error ? err.message : "unknown");
    return back(request, "?error=failed");
  }

  if (login !== cfg.adminLogin) {
    await audit("login_denied", `github user "${login}"`);
    return back(request, "?error=denied");
  }

  const token = await createSession(login);
  await audit("login", login);
  const res = back(request, "");
  const secure = isSecureRequest(request);
  res.cookies.set(sessionCookieName(secure), token, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SEC,
  });
  return res;
}
