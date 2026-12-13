/**
 * CONTACT FORM — shared validation.
 *
 * Used by the browser form (instant feedback) AND by /api/contact (the real
 * gatekeeper — the client can be bypassed, the server cannot).
 *
 * Deliberately dependency-free and free of "@/..." imports so it can be unit
 * tested with Node's built-in test runner (`npm test`).
 */

export const CONTACT_TOPICS = [
  "Internship Opportunity",
  "Research Collaboration",
  "Machine Learning Project",
  "Technical Discussion",
  "General Inquiry",
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number];

export type ContactField = "name" | "email" | "topic" | "message";
export type ContactErrors = Partial<Record<ContactField, string>>;

export interface ContactMessage {
  name: string;
  email: string;
  topic: ContactTopic;
  message: string;
}

export const LIMITS = {
  nameMin: 2,
  nameMax: 100,
  emailMax: 254,
  messageMin: 20,
  messageMax: 5000,
} as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Control characters except tab / newline / carriage return.
const CONTROL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/** Collapse whitespace and strip control characters from a single-line value. */
function cleanLine(v: string): string {
  return v.replace(CONTROL_RE, "").replace(/\s+/g, " ").trim();
}

/** Strip control characters and normalise newlines in the message body. */
function cleanBody(v: string): string {
  return v.replace(/\r\n?/g, "\n").replace(CONTROL_RE, "").trim();
}

function isTopic(v: string): v is ContactTopic {
  return (CONTACT_TOPICS as readonly string[]).includes(v);
}

export type ValidationResult =
  | { ok: true; data: ContactMessage }
  | { ok: false; errors: ContactErrors };

/**
 * Validate and normalise untrusted input. Only the four known fields are read
 * (anything else in the payload is ignored), and every value must be a string.
 */
export function validateContact(input: unknown): ValidationResult {
  const src = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const str = (k: string) => (typeof src[k] === "string" ? (src[k] as string) : "");

  const name = cleanLine(str("name"));
  const email = cleanLine(str("email")).toLowerCase();
  const topic = cleanLine(str("topic"));
  const message = cleanBody(str("message"));

  const errors: ContactErrors = {};
  if (name.length < LIMITS.nameMin) errors.name = "Please enter your name.";
  else if (name.length > LIMITS.nameMax) errors.name = `Please keep your name under ${LIMITS.nameMax} characters.`;

  if (email.length > LIMITS.emailMax || !EMAIL_RE.test(email)) errors.email = "Please enter a valid email address.";

  if (!isTopic(topic)) errors.topic = "Please choose a topic.";

  if (message.length < LIMITS.messageMin) errors.message = "A little more detail, please (20+ characters).";
  else if (message.length > LIMITS.messageMax)
    errors.message = `Please keep the message under ${LIMITS.messageMax} characters.`;

  if (Object.keys(errors).length || !isTopic(topic)) return { ok: false, errors };
  return { ok: true, data: { name, email, topic, message } };
}
