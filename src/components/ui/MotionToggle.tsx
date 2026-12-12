"use client";

import { useMotion } from "@/context/MotionContext";
import styles from "./MotionToggle.module.scss";

/**
 * Global MOTION ON / OFF kill-switch, pinned bottom-right.
 * The visible label is driven by `html[data-motion]` in CSS, so it is
 * correct from first paint (no hydration flash for reduced-motion users).
 */
export function MotionToggle() {
  const { motionEnabled, toggleMotion, ready } = useMotion();

  return (
    <button
      type="button"
      className={styles.toggle}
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
