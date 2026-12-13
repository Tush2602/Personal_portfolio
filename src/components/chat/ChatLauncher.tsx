"use client";

import { useCallback, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Sparkles, X } from "lucide-react";
import { useScrollListener } from "@/components/layout/SmoothScrollProvider";
import styles from "./ChatLauncher.module.scss";

// The chat UI (and its data) loads only when a visitor first opens it,
// so the launcher adds almost nothing to every page's JavaScript.
const ChatPanel = dynamic(() => import("./ChatPanel"), { ssr: false });

const HIDDEN_ON = ["/ask", "/admin"];

/**
 * Floating "Ask AI" button: a small round icon above the MOTION toggle. It
 * expands to show its label on hover/focus (desktop) and stays fixed in place
 * while scrolling so it's always easy to find.
 */
export function ChatLauncher() {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useScrollListener(({ y }) => setAtTop(y < 160));

  const close = useCallback(() => {
    setOpen(false);
    buttonRef.current?.focus({ preventScroll: true });
  }, []);

  if (HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return null;

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={styles.launcher}
        data-open={open ? "true" : "false"}
        data-at-top={atTop ? "true" : "false"}
        aria-label={open ? "Close the AI assistant" : "Ask AI about Tushar"}
        aria-expanded={open}
        aria-controls={loaded ? "ask-ai-panel" : undefined}
        onClick={() => {
          setLoaded(true);
          setOpen((o) => !o);
        }}
      >
        {open ? <X size={18} strokeWidth={1.7} aria-hidden="true" /> : <Sparkles size={18} strokeWidth={1.7} aria-hidden="true" />}
        <span className={styles.label} aria-hidden="true">
          {open ? "Close assistant" : "Ask AI about Tushar"}
        </span>
      </button>
      {loaded && <ChatPanel open={open} onClose={close} />}
    </>
  );
}
