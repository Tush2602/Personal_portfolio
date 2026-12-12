"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { contactEmail } from "@/data/site";
import styles from "./CopyEmail.module.scss";

/** Email address with one-click copy (falls back to selecting text). */
export function CopyEmail() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
    } catch {
      const range = document.createRange();
      const el = document.getElementById("contact-email");
      if (el) {
        range.selectNodeContents(el);
        window.getSelection()?.removeAllRanges();
        window.getSelection()?.addRange(range);
      }
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={styles.wrap}>
      <a id="contact-email" href={`mailto:${contactEmail}`} className={styles.email}>
        {contactEmail}
      </a>
      <button type="button" className={styles.button} onClick={copy} aria-live="polite">
        {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
        {copied ? "Copied" : "Copy email"}
      </button>
    </div>
  );
}
