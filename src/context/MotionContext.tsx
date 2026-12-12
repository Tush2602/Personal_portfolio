"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

/**
 * GLOBAL MOTION KILL-SWITCH
 *
 * Resolution order:
 *   1. Explicit user choice persisted in localStorage (`tj-motion`)
 *   2. OS `prefers-reduced-motion: reduce` → off
 *   3. Default → on
 *
 * The inline script in `layout.tsx` (MOTION_BOOT_SCRIPT) applies the same
 * logic to `<html data-motion>` before first paint, so there's no flash and
 * CSS can gate motion without waiting for hydration.
 */

export const MOTION_STORAGE_KEY = "tj-motion";

type MotionValue = "on" | "off";

interface MotionContextValue {
  /** true when animations, Lenis, WebGL loops and scrambles may run */
  motionEnabled: boolean;
  /** true once the client value has been read (false during SSR/first render) */
  ready: boolean;
  setMotionEnabled: (enabled: boolean) => void;
  toggleMotion: () => void;
}

const MotionContext = createContext<MotionContextValue | null>(null);

function readInitial(): MotionValue {
  if (typeof document === "undefined") return "on";
  const attr = document.documentElement.dataset.motion;
  return attr === "off" ? "off" : "on";
}

function writeAttr(value: MotionValue) {
  document.documentElement.dataset.motion = value;
}

export function MotionProvider({ children }: { children: ReactNode }) {
  // Start "on" for SSR parity; sync from <html data-motion> after mount.
  const [value, setValue] = useState<MotionValue>("on");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setValue(readInitial());
    setReady(true);

    // Follow OS changes only while the user hasn't made an explicit choice.
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e: MediaQueryListEvent) => {
      let stored: string | null = null;
      try {
        stored = window.localStorage.getItem(MOTION_STORAGE_KEY);
      } catch {
        /* storage unavailable */
      }
      if (stored === "on" || stored === "off") return;
      const next: MotionValue = e.matches ? "off" : "on";
      writeAttr(next);
      setValue(next);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const setMotionEnabled = useCallback((enabled: boolean) => {
    const next: MotionValue = enabled ? "on" : "off";
    writeAttr(next);
    try {
      window.localStorage.setItem(MOTION_STORAGE_KEY, next);
    } catch {
      /* storage unavailable — still applies for this session */
    }
    setValue(next);
  }, []);

  const toggleMotion = useCallback(() => {
    setMotionEnabled(readInitial() === "off");
  }, [setMotionEnabled]);

  const ctx = useMemo<MotionContextValue>(
    () => ({
      motionEnabled: value === "on",
      ready,
      setMotionEnabled,
      toggleMotion,
    }),
    [value, ready, setMotionEnabled, toggleMotion],
  );

  return <MotionContext.Provider value={ctx}>{children}</MotionContext.Provider>;
}

export function useMotion(): MotionContextValue {
  const ctx = useContext(MotionContext);
  if (!ctx) throw new Error("useMotion must be used inside <MotionProvider>");
  return ctx;
}

/**
 * Pre-paint boot script (stringified into <head>). Keep in sync with the
 * resolution order above.
 */
export const MOTION_BOOT_SCRIPT = `(function(){try{var d=document.documentElement;var s=localStorage.getItem('${MOTION_STORAGE_KEY}');var r=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;d.dataset.motion=(s==='on'||s==='off')?s:(r?'off':'on');}catch(e){document.documentElement.dataset.motion='on';}})();`;
