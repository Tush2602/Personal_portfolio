/**
 * POST /api/contact — receives the contact form and emails it to Tushar.
 *
 * Request:  JSON { name, email, topic, message, company?, turnstileToken? }
 * Response: JSON { ok: true } or { ok: false, error, fields? } with a status:
 *   400 validation / bad request · 403 cross-site · 413 too large · 415 not JSON
 *   429 rate limited (Retry-After) · 503 email not configured / limiter down
 *   502 email provider failed
 *
 * Privacy: nothing the visitor typed is logged. Logs carry only an error code.
 * The message is emailed to Tushar and, when storage is configured, kept in the
 * private /admin inbox for 90 days (auto-expiring). The IP is used (hashed)
 * solely as a rate-limit key.
 */

import { randomUUID } from "node:crypto";
import { after } from "next/server";
import { clientIp, hashIp, json, readJsonBody } from "@/lib/http";
import { validateContact } from "@/lib/contact/validate";
import { checkLimits, getStore, type LimitRule } from "@/lib/rateLimit";
import { turnstileEnabled, verifyTurnstile } from "@/lib/contact/turnstile";
import { getMailConfig, sendAutoReply, sendOwnerNotification } from "@/lib/contact/email";
import { markEmailed, saveMessage } from "@/lib/contact/store";
import { recordEvent } from "@/lib/stats";

const MAX_BODY_BYTES = 16 * 1024;

const RULES: readonly LimitRule[] = [
  { name: "contact-ip", scope: "visitor", limit: 3, windowSec: 60 * 60 }, // 3 messages / hour / visitor
  { name: "contact-global", scope: "global", limit: 50, windowSec: 24 * 60 * 60 }, // 50 / day overall — protects the email quota
];

export async function POST(request: Request) {
  const parsed = await readJsonBody(request, MAX_BODY_BYTES);
  if (!parsed.ok) return parsed.response;
  const body = parsed.body;

  // Honeypot filled → almost certainly a bot. Pretend success so it doesn't retry.
  if (typeof body.company === "string" && body.company.length > 0) return json(200, { ok: true });

  const result = validateContact(body);
  if (!result.ok) return json(400, { ok: false, error: "validation", fields: result.errors });

  const mail = getMailConfig();
  if (!mail) return json(503, { ok: false, error: "unavailable" });

  const ip = clientIp(request);
  try {
    const limit = await checkLimits(getStore().store, hashIp(ip), RULES);
    if (!limit.ok) return json(429, { ok: false, error: "rate_limited" }, { "Retry-After": String(limit.retryAfterSec) });
  } catch (err) {
    // Fail closed: without a working limiter we'd be an open email relay.
    console.error("[contact] rate limiter unavailable:", err instanceof Error ? err.message : "unknown");
    return json(503, { ok: false, error: "unavailable" });
  }

  if (turnstileEnabled()) {
    const token = typeof body.turnstileToken === "string" ? body.turnstileToken : "";
    if (!(await verifyTurnstile(token, ip))) return json(400, { ok: false, error: "captcha" });
  }

  const id = randomUUID();
  // Store first: if email delivery fails, the message is still safe in /admin.
  const stored = await saveMessage(result.data, id);
  try {
    await sendOwnerNotification(mail, result.data, id);
    if (stored) await markEmailed(id);
  } catch (err) {
    console.error("[contact] delivery failed:", err instanceof Error ? err.message : "unknown");
    if (!stored) return json(502, { ok: false, error: "send_failed" });
  }
  after(() => recordEvent("contact_message"));

  if (mail.autoReply) {
    try {
      await sendAutoReply(mail, result.data, id);
    } catch (err) {
      // The owner already has the message — a failed confirmation isn't the visitor's problem.
      console.error("[contact] auto-reply failed:", err instanceof Error ? err.message : "unknown");
    }
  }

  return json(200, { ok: true });
}
