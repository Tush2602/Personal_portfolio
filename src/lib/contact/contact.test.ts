/**
 * Unit tests for the contact backend's pure logic. Run: `npm test`
 * (Node's built-in runner + native TypeScript type stripping — no test deps).
 * All data below is synthetic.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { CONTACT_TOPICS, LIMITS, validateContact } from "./validate.ts";
import { MemoryStore, checkLimits, type LimitRule } from "../rateLimit.ts";
import { escapeHtml, visitorSender } from "./email.ts";

const good = {
  name: "Test Visitor",
  email: "visitor@example.com",
  topic: CONTACT_TOPICS[0],
  message: "Hello, this is a synthetic test message for the contact form.",
};

/* ------------------------------------------------------------- validation */

test("accepts a valid message and normalises it", () => {
  const r = validateContact({ ...good, name: "  Test   Visitor ", email: " Visitor@Example.COM " });
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.data.name, "Test Visitor");
    assert.equal(r.data.email, "visitor@example.com");
  }
});

test("ignores unknown fields (no mass assignment)", () => {
  const r = validateContact({ ...good, isAdmin: true, to: "someone-else@example.com" });
  assert.equal(r.ok, true);
  if (r.ok) assert.deepEqual(Object.keys(r.data).sort(), ["email", "message", "name", "topic"]);
});

test("rejects non-object and non-string input", () => {
  for (const input of [null, undefined, "x", 42, []]) assert.equal(validateContact(input).ok, false);
  const r = validateContact({ ...good, name: ["array"], message: { a: 1 } });
  assert.equal(r.ok, false);
  if (!r.ok) {
    assert.ok(r.errors.name);
    assert.ok(r.errors.message);
  }
});

test("rejects bad email, unknown topic, short and oversize fields", () => {
  const cases: Array<[Record<string, unknown>, string]> = [
    [{ email: "not-an-email" }, "email"],
    [{ email: `${"a".repeat(250)}@example.com` }, "email"],
    [{ topic: "Buy my product" }, "topic"],
    [{ name: "A" }, "name"],
    [{ name: "A".repeat(LIMITS.nameMax + 1) }, "name"],
    [{ message: "too short" }, "message"],
    [{ message: "x".repeat(LIMITS.messageMax + 1) }, "message"],
  ];
  for (const [patch, field] of cases) {
    const r = validateContact({ ...good, ...patch });
    assert.equal(r.ok, false, JSON.stringify(patch).slice(0, 60));
    if (!r.ok) assert.ok(r.errors[field as keyof typeof r.errors], field);
  }
});

test("strips control characters and newlines from single-line fields", () => {
  const r = validateContact({ ...good, name: "Test\r\nBcc: x@example.com\u0007" });
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.data.name, "Test Bcc: x@example.com");
});

/* ------------------------------------------------------------- rate limit */

const RULES: LimitRule[] = [
  { name: "ip", scope: "visitor", limit: 3, windowSec: 3600 },
  { name: "global", scope: "global", limit: 5, windowSec: 86400 },
];

test("allows up to the per-visitor limit, then blocks with Retry-After", async () => {
  const store = new MemoryStore(() => 0);
  for (let i = 0; i < 3; i++) assert.equal((await checkLimits(store, "visitor-a", RULES)).ok, true);
  const blocked = await checkLimits(store, "visitor-a", RULES);
  assert.equal(blocked.ok, false);
  if (!blocked.ok) {
    assert.equal(blocked.rule, "ip");
    assert.equal(blocked.retryAfterSec, 3600);
  }
});

test("visitors are counted separately; the global cap applies to everyone", async () => {
  const store = new MemoryStore(() => 0);
  for (let i = 0; i < 3; i++) await checkLimits(store, "visitor-a", RULES);
  assert.equal((await checkLimits(store, "visitor-b", RULES)).ok, true);
  assert.equal((await checkLimits(store, "visitor-c", RULES)).ok, true);
  const capped = await checkLimits(store, "visitor-d", RULES);
  assert.equal(capped.ok, false);
  if (!capped.ok) assert.equal(capped.rule, "global");
});

test("the window resets after it expires", async () => {
  let now = 0;
  const store = new MemoryStore(() => now);
  const rules: LimitRule[] = [{ name: "ip", scope: "visitor", limit: 1, windowSec: 60 }];
  assert.equal((await checkLimits(store, "v", rules)).ok, true);
  assert.equal((await checkLimits(store, "v", rules)).ok, false);
  now = 61_000;
  assert.equal((await checkLimits(store, "v", rules)).ok, true);
});

test("separately named global rules keep separate counters", async () => {
  const store = new MemoryStore(() => 0);
  const a: LimitRule[] = [{ name: "a-global", scope: "global", limit: 1, windowSec: 60 }];
  const b: LimitRule[] = [{ name: "b-global", scope: "global", limit: 1, windowSec: 60 }];
  assert.equal((await checkLimits(store, "x", a)).ok, true);
  assert.equal((await checkLimits(store, "y", b)).ok, true);
  assert.equal((await checkLimits(store, "z", a)).ok, false);
});

/* ------------------------------------------------------------------ email */

test("escapes HTML in email bodies", () => {
  assert.equal(escapeHtml(`<img src=x onerror="a('b')">&`), "&lt;img src=x onerror=&quot;a(&#39;b&#39;)&quot;&gt;&amp;");
});

test("sender shows the visitor's name but keeps the verified address", () => {
  const from = "Portfolio Contact <onboarding@resend.dev>";
  assert.equal(visitorSender(from, "Test Visitor"), '"Test Visitor via Portfolio" <onboarding@resend.dev>');
  assert.equal(visitorSender("onboarding@resend.dev", "Test Visitor"), '"Test Visitor via Portfolio" <onboarding@resend.dev>');
});

test("sender name can't inject another address or header", () => {
  const out = visitorSender("Portfolio Contact <onboarding@resend.dev>", 'Eve" <evil@example.com>, "x\r\nBcc: a@b.c');
  assert.equal((out.match(/</g) ?? []).length, 1);
  assert.ok(out.endsWith("<onboarding@resend.dev>"));
  assert.ok(!/[\r\n@]/.test(out.slice(0, out.indexOf("<"))));
  assert.equal(visitorSender("x <onboarding@resend.dev>", '"<>@'), '"Portfolio Contact" <onboarding@resend.dev>');
});
