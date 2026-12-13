/**
 * POST /api/track — anonymous counters reported by the browser.
 * Body: { event: "case_study_view", slug } | { event: "resume_download" }
 * Always answers 204 (even when ignored) so it reveals nothing to scripts.
 */
import { clientIp, hashIp, readJsonBody } from "@/lib/http";
import { checkLimits, getStore, type LimitRule } from "@/lib/rateLimit";
import { CLIENT_EVENTS, isValidSlug, recordEvent, type StatEvent } from "@/lib/stats";

const RULES: readonly LimitRule[] = [{ name: "track-ip", scope: "visitor", limit: 120, windowSec: 60 * 60 }];
const done = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  const parsed = await readJsonBody(request, 1024);
  if (!parsed.ok) return parsed.response;
  const { event, slug } = parsed.body;

  if (typeof event !== "string" || !(CLIENT_EVENTS as readonly string[]).includes(event)) return done();
  if (event === "case_study_view" && !isValidSlug(slug)) return done();

  const subject = hashIp(clientIp(request));
  try {
    if (!(await checkLimits(getStore().store, subject, RULES)).ok) return done();
  } catch {
    return done();
  }
  await recordEvent(event as StatEvent, { slug: event === "case_study_view" ? (slug as string) : undefined, subject });
  return done();
}
