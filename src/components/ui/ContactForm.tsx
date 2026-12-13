"use client";

import { useCallback, useRef, useState, type FormEvent } from "react";
import Script from "next/script";
import { ArrowUpRight } from "lucide-react";
import { contactEmail, contactFormEndpoint } from "@/data/site";
import { CONTACT_TOPICS, validateContact, type ContactErrors, type ContactField } from "@/lib/contact/validate";
import styles from "./ContactForm.module.scss";

/**
 * CONTACT FORM
 *
 * Posts JSON to `contactFormEndpoint` (src/data/site.ts → "/api/contact").
 * The server validates again, rate-limits, verifies Cloudflare Turnstile (when
 * configured) and emails the message — see src/app/api/contact/route.ts.
 *
 * Fallbacks: no endpoint, or the server answers 503 (email not configured /
 * limiter down) → open the visitor's mail app with the message pre-filled.
 *
 * Turnstile renders only when NEXT_PUBLIC_TURNSTILE_SITE_KEY is set at build.
 */

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

type Status = "idle" | "sending" | "sent" | "mailto" | "error";
type Problem = "generic" | "rate" | "captcha";

interface TurnstileApi {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id?: string) => void;
  remove: (id?: string) => void;
}
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

function openMailApp(data: { name: string; email: string; topic: string; message: string }) {
  const subject = encodeURIComponent(`${data.topic} — from ${data.name}`);
  const body = encodeURIComponent(`${data.message}\n\n— ${data.name} (${data.email})`);
  window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
}

export function ContactForm() {
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [problem, setProblem] = useState<Problem>("generic");

  const widgetEl = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);
  const token = useRef("");

  const renderTurnstile = useCallback(() => {
    if (!TURNSTILE_SITE_KEY || !window.turnstile || !widgetEl.current || widgetId.current) return;
    widgetId.current = window.turnstile.render(widgetEl.current, {
      sitekey: TURNSTILE_SITE_KEY,
      theme: "dark",
      appearance: "interaction-only", // invisible unless Cloudflare needs the visitor to click
      callback: (t: string) => {
        token.current = t;
      },
      "expired-callback": () => {
        token.current = "";
      },
      "error-callback": () => {
        token.current = "";
      },
    });
  }, []);

  const resetTurnstile = () => {
    token.current = "";
    if (widgetId.current) window.turnstile?.reset(widgetId.current);
  };

  const onSubmit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const form = ev.currentTarget;
    const fd = new FormData(form);
    const company = String(fd.get("company") ?? "");
    // Honeypot: bots fill hidden fields — act as if it worked.
    if (company) {
      setStatus("sent");
      return;
    }

    const raw = {
      name: String(fd.get("name") ?? ""),
      email: String(fd.get("email") ?? ""),
      topic: String(fd.get("topic") ?? ""),
      message: String(fd.get("message") ?? ""),
    };
    const checked = validateContact(raw);
    if (!checked.ok) {
      setErrors(checked.errors);
      const first = Object.keys(checked.errors)[0];
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});

    if (!contactFormEndpoint) {
      openMailApp(checked.data);
      setStatus("mailto");
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch(contactFormEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...checked.data, company, turnstileToken: token.current }),
      });
      const out = (await res.json().catch(() => ({}))) as { error?: string; fields?: ContactErrors };

      if (res.ok) {
        setStatus("sent");
        form.reset();
        resetTurnstile();
        return;
      }
      resetTurnstile(); // tokens are single-use

      if (res.status === 503) {
        // Backend not set up (or temporarily down) → hand off to the mail app.
        openMailApp(checked.data);
        setStatus("mailto");
        return;
      }
      if (res.status === 400 && out.error === "validation" && out.fields) {
        setErrors(out.fields);
        setStatus("idle");
        const first = Object.keys(out.fields)[0] as ContactField | undefined;
        if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
        return;
      }
      setProblem(res.status === 429 ? "rate" : out.error === "captcha" ? "captcha" : "generic");
      setStatus("error");
    } catch {
      setProblem("generic");
      setStatus("error");
    }
  };

  const fieldProps = (name: ContactField) => ({
    name,
    id: `cf-${name}`,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `cf-${name}-err` : undefined,
    onChange: () => errors[name] && setErrors((e) => ({ ...e, [name]: undefined })),
  });

  const problemText: Record<Problem, string> = {
    generic: "Something went wrong.",
    rate: "You've sent a few messages already — please try again later.",
    captcha: "We couldn't confirm you're human. Please try again.",
  };

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      {TURNSTILE_SITE_KEY && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          onReady={renderTurnstile}
        />
      )}

      <div className={styles.row}>
        <Field label="Your name" name="name" error={errors.name}>
          <input type="text" autoComplete="name" maxLength={100} className={styles.input} {...fieldProps("name")} />
        </Field>
        <Field label="Email" name="email" error={errors.email}>
          <input type="email" autoComplete="email" maxLength={254} className={styles.input} {...fieldProps("email")} />
        </Field>
      </div>

      <Field label="Topic" name="topic" error={errors.topic}>
        <select className={styles.input} defaultValue="" {...fieldProps("topic")}>
          <option value="" disabled>
            Choose one
          </option>
          {CONTACT_TOPICS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Message" name="message" error={errors.message}>
        <textarea rows={6} maxLength={5000} className={`${styles.input} ${styles.textarea}`} {...fieldProps("message")} />
      </Field>

      {/* Honeypot (hidden from people & assistive tech) */}
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className={styles.honeypot} aria-hidden="true" />

      {TURNSTILE_SITE_KEY && <div ref={widgetEl} className={styles.captcha} />}

      <div className={styles.footer}>
        <button type="submit" className={styles.submit} disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send message"}
          <ArrowUpRight size={15} strokeWidth={1.6} aria-hidden="true" />
        </button>
        <p className={styles.status} role="status" aria-live="polite">
          {status === "sent" && "Thanks — your message was sent. I'll get back to you soon."}
          {status === "mailto" && "Your email app should open with the message ready to send."}
          {status === "error" && (
            <>
              {problemText[problem]} You can also email <a href={`mailto:${contactEmail}`}>{contactEmail}</a> directly.
            </>
          )}
          {status === "idle" && !contactFormEndpoint && "Opens your email app with the message pre-filled."}
        </p>
      </div>
      <p className={styles.privacy}>
        Your message is emailed to Tushar and kept in his private inbox for up to 90 days, then deleted automatically.
        It&apos;s never shared or used for anything else.
      </p>
    </form>
  );
}

function Field({
  label,
  name,
  error,
  children,
}: {
  label: string;
  name: ContactField;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={styles.field}>
      <label htmlFor={`cf-${name}`} className={styles.label}>
        {label}
      </label>
      {children}
      {error && (
        <p id={`cf-${name}-err`} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
