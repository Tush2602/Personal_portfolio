"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, X } from "lucide-react";
import { useSmoothScroll } from "@/components/layout/SmoothScrollProvider";
import { AskChat } from "./AskChat";
import { chatSuggestions } from "./suggestions";
import styles from "./ChatLauncher.module.scss";

/**
 * Floating chat panel (loaded on first open). Stays mounted afterwards so the
 * conversation survives closing the panel and moving between pages.
 * Desktop: a panel above the launcher. Phones: a full-screen sheet.
 */
export default function ChatPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const { stop, start } = useSmoothScroll();

  useEffect(() => {
    if (!open) return;
    ref.current?.querySelector<HTMLTextAreaElement>("textarea")?.focus({ preventScroll: true });

    // Full-screen on phones → pause page scrolling underneath.
    const phone = window.matchMedia("(max-width: 767px)").matches;
    if (phone) stop();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      if (phone) start();
    };
  }, [open, onClose, stop, start]);

  return (
    <div
      ref={ref}
      id="ask-ai-panel"
      className={styles.panel}
      role="dialog"
      aria-label="Ask about Tushar — AI assistant"
      hidden={!open}
    >
      <div className={styles.head}>
        <div>
          <p className={styles.title}>Ask about Tushar</p>
          <p className={styles.sub}>AI assistant · answers from this portfolio</p>
        </div>
        <div className={styles.headActions}>
          <Link href="/ask" className={styles.iconLink} onClick={onClose} aria-label="Open the full-page assistant">
            <ArrowUpRight size={16} strokeWidth={1.6} aria-hidden="true" />
          </Link>
          <button type="button" className={styles.iconLink} onClick={onClose} aria-label="Close the assistant">
            <X size={16} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className={styles.body}>
        <AskChat suggestions={chatSuggestions} variant="panel" />
      </div>
      <p className={styles.note}>
        Powered by Google Gemini — may be wrong; please don&apos;t share personal info.
      </p>
    </div>
  );
}
