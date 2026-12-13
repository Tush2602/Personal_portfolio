/**
 * Tiny key-value layer for counters, stored contact messages and admin sessions.
 *
 *   • UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN → Upstash Redis (REST)
 *   • otherwise, in development only → an in-memory stand-in (lost on restart)
 *   • otherwise (production without Upstash) → null: features that need
 *     storage switch themselves off instead of pretending to work.
 *
 * Only the handful of Redis commands this site uses are exposed.
 */

type Cmd = (string | number)[];

export interface Kv {
  /** true = shared, durable storage (Upstash); false = per-process dev memory */
  durable: boolean;
  exec(cmds: Cmd[]): Promise<unknown[]>;
}

/* -------------------------------------------------------------- Upstash */

function upstash(url: string, token: string): Kv {
  return {
    durable: true,
    async exec(cmds) {
      const res = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(cmds.map((c) => c.map(String))),
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) throw new Error(`kv_http_${res.status}`);
      const out = (await res.json()) as Array<{ result?: unknown; error?: string }>;
      const failed = out.find((r) => r.error);
      if (failed) throw new Error(`kv_error`);
      return out.map((r) => r.result ?? null);
    },
  };
}

/* ---------------------------------------------------------------- memory */

interface Entry {
  value: string | Map<string, string> | string[];
  expiresAt: number | null;
}

class MemoryKv implements Kv {
  durable = false;
  private data = new Map<string, Entry>();

  private live(key: string): Entry | undefined {
    const e = this.data.get(key);
    if (e && e.expiresAt !== null && e.expiresAt <= Date.now()) {
      this.data.delete(key);
      return undefined;
    }
    return e;
  }

  private run(c: Cmd): unknown {
    const [op, ...a] = c.map(String);
    const key = a[0];
    const e = this.live(key);
    switch (op.toUpperCase()) {
      case "GET":
        return typeof e?.value === "string" ? e.value : null;
      case "SET": {
        const nx = a.includes("NX");
        if (nx && e) return null;
        const ex = a.indexOf("EX");
        this.data.set(key, { value: a[1], expiresAt: ex > 0 ? Date.now() + Number(a[ex + 1]) * 1000 : null });
        return "OK";
      }
      case "DEL":
        return a.reduce((n, k) => n + (this.data.delete(k) ? 1 : 0), 0);
      case "INCR": {
        const v = Number(typeof e?.value === "string" ? e.value : 0) + 1;
        this.data.set(key, { value: String(v), expiresAt: e?.expiresAt ?? null });
        return v;
      }
      case "EXPIRE": {
        if (!e || (a.includes("NX") && e.expiresAt !== null)) return 0;
        e.expiresAt = Date.now() + Number(a[1]) * 1000;
        return 1;
      }
      case "TTL":
        return !e ? -2 : e.expiresAt === null ? -1 : Math.ceil((e.expiresAt - Date.now()) / 1000);
      case "HSET": {
        const m = e?.value instanceof Map ? e.value : new Map<string, string>();
        for (let i = 1; i + 1 < a.length; i += 2) m.set(a[i], a[i + 1]);
        this.data.set(key, { value: m, expiresAt: e?.expiresAt ?? null });
        return 1;
      }
      case "HINCRBY": {
        const m = e?.value instanceof Map ? e.value : new Map<string, string>();
        const v = Number(m.get(a[1]) ?? 0) + Number(a[2]);
        m.set(a[1], String(v));
        this.data.set(key, { value: m, expiresAt: e?.expiresAt ?? null });
        return v;
      }
      case "HGETALL":
        return e?.value instanceof Map ? [...e.value].flat() : [];
      case "LPUSH": {
        const l = Array.isArray(e?.value) ? e.value : [];
        l.unshift(...a.slice(1).reverse());
        this.data.set(key, { value: l, expiresAt: e?.expiresAt ?? null });
        return l.length;
      }
      case "LRANGE": {
        const l = Array.isArray(e?.value) ? e.value : [];
        const end = Number(a[2]);
        return l.slice(Number(a[1]), end < 0 ? l.length + end + 1 : end + 1);
      }
      case "LTRIM": {
        if (Array.isArray(e?.value)) {
          const end = Number(a[2]);
          e.value = e.value.slice(Number(a[1]), end < 0 ? e.value.length + end + 1 : end + 1);
        }
        return "OK";
      }
      case "LREM": {
        if (!Array.isArray(e?.value)) return 0;
        const before = e.value.length;
        e.value = e.value.filter((x) => x !== a[2]);
        return before - e.value.length;
      }
      default:
        throw new Error(`kv_unsupported_${op}`);
    }
  }

  async exec(cmds: Cmd[]) {
    return cmds.map((c) => this.run(c));
  }
}

/* ---------------------------------------------------------------- access */

let memory: MemoryKv | undefined;

export function getKv(): Kv | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) return upstash(url, token);
  if (process.env.NODE_ENV !== "production") return (memory ??= new MemoryKv());
  return null;
}

/** Redis HGETALL result (flat [k, v, k, v]) → object. */
export function toRecord(flat: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (Array.isArray(flat)) for (let i = 0; i + 1 < flat.length; i += 2) out[String(flat[i])] = String(flat[i + 1]);
  else if (flat && typeof flat === "object") Object.assign(out, flat); // some clients return objects
  return out;
}
