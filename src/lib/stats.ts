import { getKv, toRecord } from "@/lib/kv";
import { projects } from "@/data/projects";

/**
 * Private, anonymous counters shown only on /admin.
 * No cookies, no IPs stored: a salted IP hash is used only as a 24-hour
 * "already counted today" marker so one visitor isn't counted twice a day.
 */

export const STAT_EVENTS = ["case_study_view", "resume_download", "contact_message", "chat_question"] as const;
export type StatEvent = (typeof STAT_EVENTS)[number];

/** Events the browser may report through /api/track (the rest are counted server-side). */
export const CLIENT_EVENTS: readonly StatEvent[] = ["case_study_view", "resume_download"];

const DAY_TTL_SEC = 100 * 24 * 60 * 60;
const projectSlugs = new Set(projects.map((p) => p.slug));

export function isValidSlug(slug: unknown): slug is string {
  return typeof slug === "string" && projectSlugs.has(slug);
}

function day(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}

/**
 * Count an event. `subject` (a hashed IP) makes it "unique per visitor per day".
 * Best-effort: storage errors are swallowed — stats must never break a request.
 */
export async function recordEvent(event: StatEvent, opts: { slug?: string; subject?: string } = {}): Promise<void> {
  const kv = getKv();
  if (!kv) return;
  const field = opts.slug ? `${event}:${opts.slug}` : event;
  const today = day();
  try {
    if (opts.subject) {
      const [fresh] = await kv.exec([["SET", `stats:seen:${today}:${field}:${opts.subject}`, "1", "EX", 86400, "NX"]]);
      if (fresh === null) return;
    }
    await kv.exec([
      ["HINCRBY", "stats:total", field, 1],
      ["HINCRBY", `stats:day:${today}`, field, 1],
      ["EXPIRE", `stats:day:${today}`, DAY_TTL_SEC],
    ]);
  } catch (err) {
    console.warn("[stats] not recorded:", err instanceof Error ? err.message : "unknown");
  }
}

export interface StatsSnapshot {
  totals: Record<string, number>;
  days: { date: string; counts: Record<string, number> }[];
  durable: boolean;
}

export async function readStats(numDays = 14): Promise<StatsSnapshot | null> {
  const kv = getKv();
  if (!kv) return null;
  const dates = Array.from({ length: numDays }, (_, i) => day(new Date(Date.now() - i * 86400_000)));
  const out = await kv.exec([["HGETALL", "stats:total"], ...dates.map((d) => ["HGETALL", `stats:day:${d}`])]);
  const num = (r: Record<string, string>) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Number(v) || 0]));
  return {
    totals: num(toRecord(out[0])),
    days: dates.map((date, i) => ({ date, counts: num(toRecord(out[i + 1])) })),
    durable: kv.durable,
  };
}
