"use client";

import { useState } from "react";
import { useMotion } from "@/context/MotionContext";
import { useScrollListener } from "@/components/layout/SmoothScrollProvider";
import styles from "./MotionToggle.module.scss";

/**
 * Global MOTION ON / OFF kill-switch, pinned bottom-right.
 * The visible label is driven by `html[data-motion]` in CSS, so it is
 * correct from first paint (no hydration flash for reduced-motion users).
 *
 * Phones: hidden while the page is at the very top, where the hero buttons sit
 * at the bottom edge of small screens; it fades in once the visitor scrolls.
 * The same switch is always available in the mobile menu.
 */
export function MotionToggle() {
  const { motionEnabled, toggleMotion, ready } = useMotion();
  const [atTop, setAtTop] = useState(true);

  useScrollListener(({ y }) => setAtTop(y < 160));

  return (
    <button
      type="button"
      className={styles.toggle}
      data-at-top={atTop ? "true" : "false"}
      onClick={toggleMotion}
      aria-pressed={ready ? motionEnabled : undefined}
      aria-label={ready ? `Motion ${motionEnabled ? "on" : "off"}. Toggle animations` : "Toggle animations"}
      title="Toggle motion & animations"
    >
      <span className={styles.dot} aria-hidden="true" />
      <span className={styles.label} aria-hidden="true">
        Motion <span className={styles.on}>On</span>
        <span className={styles.off}>Off</span>
      </span>
    </button>
  );
}

/** Inline variant for the mobile menu. */
export function MotionMenuToggle({ className }: { className?: string }) {
  const { motionEnabled, toggleMotion, ready } = useMotion();
  return (
    <button
      type="button"
      className={[styles.menuToggle, className].filter(Boolean).join(" ")}
      onClick={toggleMotion}
      aria-pressed={ready ? motionEnabled : undefined}
    >
      <span className={styles.dot} aria-hidden="true" />
      Motion <span className={styles.on}>On</span>
      <span className={styles.off}>Off</span>
    </button>
  );
}
