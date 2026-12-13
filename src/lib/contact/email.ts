/**
 * CONTACT FORM — email delivery through Resend's HTTP API (no SDK needed).
 *
 * Env (server-only):
 *   RESEND_API_KEY        required to send
 *   CONTACT_TO_EMAIL      inbox that receives messages
 *   CONTACT_FROM_EMAIL    sender; "onboarding@resend.dev" works without a domain
 *                         but can only deliver to the Resend account's own email
 *   CONTACT_AUTOREPLY     "true" to send a confirmation to the visitor
 *                         (needs a verified domain in CONTACT_FROM_EMAIL)
 */

import type { ContactMessage } from "./validate";

const RESEND_URL = "https://api.resend.com/emails";
const DEFAULT_FROM = "Portfolio Contact <onboarding@resend.dev>";

export interface MailConfig {
  apiKey: string;
  to: string;
  from: string;
  autoReply: boolean;
}

/** Returns null when email isn't configured — the route then reports "unavailable". */
export function getMailConfig(): MailConfig | null {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) return null;
  return {
    apiKey,
    to,
    from: process.env.CONTACT_FROM_EMAIL || DEFAULT_FROM,
    autoReply: process.env.CONTACT_AUTOREPLY === "true",
  };
}

export function escapeHtml(v: string): string {
  return v
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Single line, no CR/LF, bounded length — safe for a subject line. */
function subjectSafe(v: string, max = 120): string {
  return v.replace(/[\r\n]+/g, " ").slice(0, max);
}

/** Bare address from a sender like "Name <a@b.c>" or "a@b.c". */
function senderAddress(from: string): string {
  const m = from.match(/<([^>]+)>/);
  return (m ? m[1] : from).trim();
}

/**
 * Display name for the owner notification, e.g. "Jane Doe via Portfolio".
 * Only the NAME changes — the address stays the verified sender, so SPF/DKIM
 * still pass. Characters with meaning in an address header are removed.
 */
export function visitorSender(from: string, visitorName: string): string {
  const name = visitorName.replace(/["<>,;:\\@()[\]\r\n]/g, "").replace(/\s+/g, " ").trim().slice(0, 60);
  const display = name ? `${name} via Portfolio` : "Portfolio Contact";
  return `"${display}" <${senderAddress(from)}>`;
}

async function send(cfg: MailConfig, payload: Record<string, unknown>, idempotencyKey: string): Promise<void> {
  const res = await fetch(RESEND_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify(payload),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  // Only the status code is surfaced — the response body may echo message content.
  if (!res.ok) throw new Error(`resend_http_${res.status}`);
}

/** Notify the site owner. Reply-To is the visitor, so "Reply" in the inbox just works. */
export async function sendOwnerNotification(cfg: MailConfig, msg: ContactMessage, id: string): Promise<void> {
  const text = [
    `New message from the portfolio contact form`,
    ``,
    `Name:  ${msg.name}`,
    `Email: ${msg.email}`,
    `Topic: ${msg.topic}`,
    ``,
    msg.message,
  ].join("\n");

  const html = `
    <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;line-height:1.55;color:#111">
      <p style="margin:0 0 16px;color:#666;font-size:13px">New message from the portfolio contact form</p>
      <table style="border-collapse:collapse;font-size:14px;margin-bottom:16px">
        <tr><td style="padding:2px 12px 2px 0;color:#666">Name</td><td>${escapeHtml(msg.name)}</td></tr>
        <tr><td style="padding:2px 12px 2px 0;color:#666">Email</td><td>${escapeHtml(msg.email)}</td></tr>
        <tr><td style="padding:2px 12px 2px 0;color:#666">Topic</td><td>${escapeHtml(msg.topic)}</td></tr>
      </table>
      <div style="white-space:pre-wrap;font-size:15px;border-left:3px solid #E85D2A;padding-left:14px">${escapeHtml(msg.message)}</div>
    </div>`;

  await send(
    cfg,
    {
      from: visitorSender(cfg.from, msg.name),
      to: [cfg.to],
      reply_to: msg.email,
      subject: subjectSafe(`[Portfolio] ${msg.topic} — ${msg.name}`),
      text,
      html,
    },
    `contact-owner-${id}`,
  );
}

/**
 * Confirmation to the visitor. Intentionally fixed text that does NOT echo the
 * submitted message or name back — otherwise the form could be abused to send
 * arbitrary content to any address someone types in.
 */
export async function sendAutoReply(cfg: MailConfig, msg: ContactMessage, id: string): Promise<void> {
  const text = [
    `Hi,`,
    ``,
    `Thanks for getting in touch through my portfolio — your message has reached me and I'll reply as soon as I can.`,
    ``,
    `If you didn't send this, you can safely ignore this email.`,
    ``,
    `— Tushar Joshi`,
  ].join("\n");

  await send(
    cfg,
    {
      from: cfg.from,
      to: [msg.email],
      reply_to: cfg.to,
      subject: "Thanks for your message — Tushar Joshi",
      text,
    },
    `contact-reply-${id}`,
  );
}
