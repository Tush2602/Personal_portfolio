"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useMotion } from "@/context/MotionContext";

/**
 * Kinetic character scramble — zero dependencies.
 *
 * Unrevealed characters cycle through technical glyphs while the real string
 * resolves left → right over `duration` ms. Whitespace is never scrambled so
 * word shapes stay readable mid-animation.
 *
 * Renders the real text when motion is off (calls become no-ops).
 *
 * Usage:
 *   const { display, scramble } = useScrambleText("Explore my work");
 *   <button onMouseEnter={scramble}>{display}</button>
 *
 *   // Re-scramble whenever `text` changes (e.g. canvas mode label):
 *   const { display } = useScrambleText(mode, { playOnChange: true });
 */

export const SCRAMBLE_GLYPHS = "~+/<>—*#01$%@";

export interface ScrambleOptions {
  duration?: number;
  glyphs?: string;
  /** Re-run when `text` changes (after the first render). */
  playOnChange?: boolean;
  /** Run once on mount. */
  playOnMount?: boolean;
  /** How often glyphs re-roll, in ms (keeps the flicker legible). */
  frameInterval?: number;
}

export function useScrambleText(text: string, options: ScrambleOptions = {}) {
  const {
    duration = 320,
    glyphs = SCRAMBLE_GLYPHS,
    playOnChange = false,
    playOnMount = false,
    frameInterval = 32,
  } = options;

  const { motionEnabled } = useMotion();
  const [display, setDisplay] = useState(text);
  const rafRef = useRef<number | null>(null);
  const isFirst = useRef(true);
  const textRef = useRef(text);
  textRef.current = text;

  const cancel = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const scramble = useCallback(() => {
    const target = textRef.current;
    cancel();
    if (!motionEnabled || typeof window === "undefined") {
      setDisplay(target);
      return;
    }

    const start = performance.now();
    let lastRoll = 0;
    const len = target.length;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      if (now - lastRoll >= frameInterval || progress === 1) {
        lastRoll = now;
        const revealed = Math.floor(progress * len);
        let out = "";
        for (let i = 0; i < len; i++) {
          const ch = target[i];
          if (i < revealed || ch === " ") out += ch;
          else out += glyphs[(Math.random() * glyphs.length) | 0];
        }
        setDisplay(out);
      }
      if (progress < 1) rafRef.current = requestAnimationFrame(tick);
      else {
        rafRef.current = null;
        setDisplay(target);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [cancel, duration, frameInterval, glyphs, motionEnabled]);

  // Keep display in sync with new text; optionally animate the change.
  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      if (playOnMount) scramble();
      else setDisplay(text);
      return;
    }
    if (playOnChange) scramble();
    else setDisplay(text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  // Snap to final text if motion is switched off mid-scramble.
  useEffect(() => {
    if (!motionEnabled) {
      cancel();
      setDisplay(textRef.current);
    }
  }, [motionEnabled, cancel]);

  useEffect(() => cancel, [cancel]);

  return { display, scramble, cancel };
}
