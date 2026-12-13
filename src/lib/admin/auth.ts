import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { getKv, toRecord } from "@/lib/kv";

/**
 * /admin authentication — "Sign in with GitHub", allowed for ONE account.
 *
 * Env (server-only):
 *   GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET   from a GitHub OAuth App
 *   ADMIN_GITHUB_LOGIN                        the only GitHub username allowed in
 *
 * Sessions are random 256-bit tokens in an HttpOnly cookie. Only a SHA-256 of
 * the token is stored server-side (so a storage leak can't be replayed), with
 * an 8-hour expiry; signing out deletes it immediately (revocable sessions).
 * The GitHub access token is used once to read the username, then revoked —
 * it is never stored.
 */

export const SESSION_TTL_SEC = 8 * 60 * 60;
export const STATE_TTL_SEC = 10 * 60;
const AUDIT_KEY = "admin:audit";
const AUDIT_MAX = 200;

export interface AdminConfig {
  clientId: string;
  clientSecret: string;
  adminLogin: string;
}

/** Null when admin isn't set up (missing env or no storage) — /admin then explains what's missing. */
export function getAdminConfig(): AdminConfig | null {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  const adminLogin = process.env.ADMIN_GITHUB_LOGIN?.trim().toLowerCase();
  if (!clientId || !clientSecret || !adminLogin || !getKv()) return null;
  return { clientId, clientSecret, adminLogin };
}

export function missingAdminSetup(): string[] {
  const missing = ["GITHUB_CLIENT_ID", "GITHUB_CLIENT_SECRET", "ADMIN_GITHUB_LOGIN"].filter((k) => !process.env[k]);
  if (!getKv()) missing.push("UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN");
  return missing;
}

/* ---------------------------------------------------------------- cookies */

/** `__Host-` prefix on HTTPS (no Domain, Path=/, Secure) — plain name on http://localhost. */
export function sessionCookieName(secure: boolean): string {
  return secure ? "__Host-tj_admin" : "tj_admin";
}
export const STATE_COOKIE = "tj_admin_oauth";

export function isSecureRequest(request: Request): boolean {
  const proto = request.headers.get("x-forwarded-proto") ?? new URL(request.url).protocol.replace(":", "");
  return proto === "https";
}

/* ------------------------------------------------------------- PKCE/state */

const b64url = (buf: Buffer) => buf.toString("base64url");

export function newOAuthState(): { state: string; verifier: string; challenge: string } {
  const state = b64url(randomBytes(24));
  const verifier = b64url(randomBytes(48));
  const challenge = b64url(createHash("sha256").update(verifier).digest());
  return { state, verifier, challenge };
}

export function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/* --------------------------------------------------------------- sessions */

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
const sessionKey = (token: string) => `admin:session:${hashToken(token)}`;

export async function createSession(login: string): Promise<string> {
  const kv = getKv();
  if (!kv) throw new Error("no_storage");
  const token = b64url(randomBytes(32));
  await kv.exec([
    ["HSET", sessionKey(token), "login", login, "createdAt", new Date().toISOString()],
    ["EXPIRE", sessionKey(token), SESSION_TTL_SEC],
  ]);
  return token;
}

export interface AdminSession {
  login: string;
  createdAt: string;
}

export async function getSession(token: string | undefined): Promise<AdminSession | null> {
  const cfg = getAdminConfig();
  const kv = getKv();
  if (!cfg || !kv || !token || token.length < 40 || token.length > 64) return null;
  try {
    const [row] = await kv.exec([["HGETALL", sessionKey(token)]]);
    const r = toRecord(row);
    // Re-check against the configured admin on every request: changing
    // ADMIN_GITHUB_LOGIN locks out existing sessions of the old account.
    if (!r.login || r.login !== cfg.adminLogin) return null;
    return { login: r.login, createdAt: r.createdAt ?? "" };
  } catch {
    return null; // deny by default
  }
}

export async function destroySession(token: string | undefined): Promise<void> {
  const kv = getKv();
  if (!kv || !token) return;
  await kv.exec([["DEL", sessionKey(token)]]).catch(() => undefined);
}

/** Reads the session cookie from a raw Cookie header (route handlers). */
export function tokenFromRequest(request: Request): string | undefined {
  const name = sessionCookieName(isSecureRequest(request));
  const cookie = request.headers.get("cookie") ?? "";
  for (const part of cookie.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return undefined;
}

/* ------------------------------------------------------------------ audit */

export interface AuditEntry {
  at: string;
  event: string;
  detail: string;
}

/** Append-only (capped) audit trail shown on /admin. Never contains message content. */
export async function audit(event: string, detail = ""): Promise<void> {
  const kv = getKv();
  if (!kv) return;
  const entry = JSON.stringify({ at: new Date().toISOString(), event, detail: detail.slice(0, 120) });
  await kv.exec([["LPUSH", AUDIT_KEY, entry], ["LTRIM", AUDIT_KEY, 0, AUDIT_MAX - 1]]).catch(() => undefined);
}

export async function readAudit(limit = 30): Promise<AuditEntry[]> {
  const kv = getKv();
  if (!kv) return [];
  const [rows] = (await kv.exec([["LRANGE", AUDIT_KEY, 0, limit - 1]])) as [string[] | null];
  return (rows ?? []).flatMap((r) => {
    try {
      return [JSON.parse(r) as AuditEntry];
    } catch {
      return [];
    }
  });
}

/* ----------------------------------------------------------------- GitHub */

const UA = "tushar-portfolio-admin";

/** Exchange the OAuth code, read the username, revoke the token. Returns the lowercase login. */
export async function githubLogin(cfg: AdminConfig, code: string, verifier: string, redirectUri: string): Promise<string> {
  const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json", "User-Agent": UA },
    body: JSON.stringify({
      client_id: cfg.clientId,
      client_secret: cfg.clientSecret,
      code,
      redirect_uri: redirectUri,
      code_verifier: verifier,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  const tokenJson = (await tokenRes.json().catch(() => ({}))) as { access_token?: string; error?: string };
  if (!tokenRes.ok || !tokenJson.access_token) throw new Error(`github_token_${tokenJson.error ?? tokenRes.status}`);
  const accessToken = tokenJson.access_token;

  try {
    const userRes = await fetch("https://api.github.com/user", {
      headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/vnd.github+json", "User-Agent": UA },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    const user = (await userRes.json().catch(() => ({}))) as { login?: string };
    if (!userRes.ok || !user.login) throw new Error(`github_user_${userRes.status}`);
    return user.login.toLowerCase();
  } finally {
    // We only needed the username — revoke the token so nothing reusable exists.
    void fetch(`https://api.github.com/applications/${encodeURIComponent(cfg.clientId)}/token`, {
      method: "DELETE",
      headers: {
        Authorization: `Basic ${Buffer.from(`${cfg.clientId}:${cfg.clientSecret}`).toString("base64")}`,
        Accept: "application/vnd.github+json",
        "User-Agent": UA,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ access_token: accessToken }),
      cache: "no-store",
    }).catch(() => undefined);
  }
}
