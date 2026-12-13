/**
 * RATE LIMITING (contact form, chatbot) — fixed windows.
 *
 * Store selection:
 *   • UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN set → Upstash Redis
 *     (shared by every serverless instance — required for real protection).
 *   • otherwise → in-memory Map (fine for local dev; on Vercel each instance
 *     keeps its own counter, so it only slows abuse down).
 *
 * Keys never contain a raw IP address: callers pass a hashed identifier.
 * No "@/..." imports so it can be unit tested with `node --test`.
 */

export interface CounterStore {
  /** Increment `key` and return the new count; the key expires `windowSec` after its first hit. */
  incr(key: string, windowSec: number): Promise<{ count: number; ttlSec: number }>;
}

export interface LimitRule {
  /** Short label used in the key, e.g. "contact-ip" or "chat-global". Must be unique per rule. */
  name: string;
  limit: number;
  windowSec: number;
  /** "visitor" counts per subject (hashed IP); "global" counts everyone together. */
  scope: "visitor" | "global";
}

export type LimitResult = { ok: true } | { ok: false; retryAfterSec: number; rule: string };

/** Check every rule in order; the first one exceeded wins. */
export async function checkLimits(
  store: CounterStore,
  subject: string,
  rules: readonly LimitRule[],
): Promise<LimitResult> {
  for (const rule of rules) {
    const key = `rl:${rule.name}:${rule.scope === "global" ? "all" : subject}`;
    const { count, ttlSec } = await store.incr(key, rule.windowSec);
    if (count > rule.limit) return { ok: false, retryAfterSec: Math.max(1, ttlSec), rule: rule.name };
  }
  return { ok: true };
}

/* ------------------------------------------------------------------ stores */

export class MemoryStore implements CounterStore {
  private hits = new Map<string, { count: number; resetAt: number }>();
  private now: () => number;

  constructor(now: () => number = Date.now) {
    this.now = now;
  }

  async incr(key: string, windowSec: number) {
    const t = this.now();
    let entry = this.hits.get(key);
    if (!entry || entry.resetAt <= t) {
      entry = { count: 0, resetAt: t + windowSec * 1000 };
      this.hits.set(key, entry);
    }
    entry.count += 1;
    // Opportunistic cleanup so the map can't grow without bound.
    if (this.hits.size > 5000) {
      for (const [k, v] of this.hits) if (v.resetAt <= t) this.hits.delete(k);
    }
    return { count: entry.count, ttlSec: Math.ceil((entry.resetAt - t) / 1000) };
  }
}

export class UpstashStore implements CounterStore {
  private url: string;
  private token: string;

  constructor(url: string, token: string) {
    this.url = url;
    this.token = token;
  }

  async incr(key: string, windowSec: number) {
    // One round trip: INCR, set the expiry only if none exists yet, read the TTL.
    const res = await fetch(`${this.url.replace(/\/$/, "")}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${this.token}`, "Content-Type": "application/json" },
      body: JSON.stringify([
        ["INCR", key],
        ["EXPIRE", key, String(windowSec), "NX"],
        ["TTL", key],
      ]),
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) throw new Error(`upstash_http_${res.status}`);
    const out = (await res.json()) as Array<{ result?: unknown; error?: string }>;
    const count = Number(out[0]?.result);
    const ttl = Number(out[2]?.result);
    if (!Number.isFinite(count) || out.some((r) => r.error)) throw new Error("upstash_bad_response");
    return { count, ttlSec: Number.isFinite(ttl) && ttl > 0 ? ttl : windowSec };
  }
}

let memory: MemoryStore | undefined;

/** Pick the store from the environment (read at call time, not import time). */
export function getStore(): { store: CounterStore; shared: boolean } {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) return { store: new UpstashStore(url, token), shared: true };
  memory ??= new MemoryStore();
  return { store: memory, shared: false };
}
