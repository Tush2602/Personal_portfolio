/** POST /api/admin/logout — revoke the session server-side and clear the cookie. */
import { NextResponse } from "next/server";
import { isSameOrigin, json } from "@/lib/http";
import { audit, destroySession, getSession, isSecureRequest, sessionCookieName, tokenFromRequest } from "@/lib/admin/auth";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json(403, { ok: false, error: "forbidden" });
  const token = tokenFromRequest(request);
  const session = await getSession(token);
  await destroySession(token);
  if (session) await audit("logout", session.login);

  const res = NextResponse.redirect(new URL("/admin", request.url), 303);
  res.headers.set("Cache-Control", "no-store");
  res.cookies.set(sessionCookieName(isSecureRequest(request)), "", { path: "/", maxAge: 0 });
  return res;
}
