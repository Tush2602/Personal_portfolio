"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { contactEmail, contactFormEndpoint } from "@/data/site";
import styles from "./ContactForm.module.scss";

/**
 * CONTACT FORM
 *
 * Frontend-only by default: validates, then opens the visitor's mail client
 * with the message pre-filled (no data leaves the browser).
 *
 * TO CONNECT A BACKEND — set `contactFormEndpoint` in src/data/site.ts:
 *   • Formspree: "https://formspree.io/f/<your-id>"  (works as-is: JSON POST)
 *   • Resend:    create src/app/api/contact/route.ts that calls the Resend SDK
 *                with RESEND_API_KEY, then set the endpoint to "/api/contact"
 * The request body is JSON: { name, email, topic, message }.
 */

type Field = "name" | "email" | "topic" | "message";
type Errors = Partial<Record<Field, string>>;
type Status = "idle" | "sending" | "sent" | "error";

const TOPICS = [
  "Internship Opportunity",
  "Research Collaboration",
  "Machine Learning Project",
  "Technical Discussion",
  "General Inquiry",
];

function validate(data: Record<Field, string>): Errors {
  const e: Errors = {};
  if (data.name.trim().length < 2) e.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email.trim())) e.email = "Please enter a valid email address.";
  if (!data.topic) e.topic = "Please choose a topic.";
  if (data.message.trim().length < 20) e.message = "A little more detail, please (20+ characters).";
  return e;
}

export function ContactForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");

  const onSubmit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const form = ev.currentTarget;
    const fd = new FormData(form);
    // Honeypot: bots fill hidden fields
    if (fd.get("company")) return;

    const data = {
      name: String(fd.get("name") ?? ""),
      email: String(fd.get("email") ?? ""),
      topic: String(fd.get("topic") ?? ""),
      message: String(fd.get("message") ?? ""),
    };
    const found = validate(data);
    setErrors(found);
    if (Object.keys(found).length) {
      const first = Object.keys(found)[0];
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    if (!contactFormEndpoint) {
      // Frontend-only mode → hand off to the visitor's email client.
      const subject = encodeURIComponent(`${data.topic} — from ${data.name}`);
      const body = encodeURIComponent(`${data.message}\n\n— ${data.name} (${data.email})`);
      window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
      setStatus("sent");
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch(contactFormEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  };

  const fieldProps = (name: Field) => ({
    name,
    id: `cf-${name}`,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `cf-${name}-err` : undefined,
    onChange: () => errors[name] && setErrors((e) => ({ ...e, [name]: undefined })),
  });

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <div className={styles.row}>
        <Field label="Your name" name="name" error={errors.name}>
          <input type="text" autoComplete="name" className={styles.input} {...fieldProps("name")} />
        </Field>
        <Field label="Email" name="email" error={errors.email}>
          <input type="email" autoComplete="email" className={styles.input} {...fieldProps("email")} />
        </Field>
      </div>

      <Field label="Topic" name="topic" error={errors.topic}>
        <select className={styles.input} defaultValue="" {...fieldProps("topic")}>
          <option value="" disabled>
            Choose one
          </option>
          {TOPICS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Message" name="message" error={errors.message}>
        <textarea rows={6} className={`${styles.input} ${styles.textarea}`} {...fieldProps("message")} />
      </Field>

      {/* Honeypot (hidden from people & assistive tech) */}
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className={styles.honeypot} aria-hidden="true" />

      <div className={styles.footer}>
        <button type="submit" className={styles.submit} disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send message"}
          <ArrowUpRight size={15} strokeWidth={1.6} aria-hidden="true" />
        </button>
        <p className={styles.status} role="status" aria-live="polite">
          {status === "sent" &&
            (contactFormEndpoint ? "Thanks — your message was sent." : "Your email app should open with the message ready to send.")}
          {status === "error" && (
            <>
              Something went wrong. Please email <a href={`mailto:${contactEmail}`}>{contactEmail}</a> directly.
            </>
          )}
          {status === "idle" && !contactFormEndpoint && "Opens your email app with the message pre-filled."}
        </p>
      </div>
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
  name: Field;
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
