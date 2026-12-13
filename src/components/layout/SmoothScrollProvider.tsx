"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "@/context/MotionContext";

/**
 * Lenis smooth scroll synced to the GSAP ticker + ScrollTrigger.
 *
 * - MOTION ON  → Lenis instance drives scroll, GSAP ticker calls lenis.raf.
 * - MOTION OFF → Lenis destroyed, native scroll restored, ScrollTrigger
 *               refreshed against native scroll.
 *
 * Consumers subscribe to scroll via `useScrollListener` which works in both
 * modes (Lenis events or native `scroll` events).
 */

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export const NAV_OFFSET = 88;

export interface ScrollState {
  y: number;
  /** +1 down, -1 up, 0 idle */
  direction: 1 | -1 | 0;
  velocity: number;
}

type Listener = (state: ScrollState) => void;

interface SmoothScrollContextValue {
  getLenis: () => Lenis | null;
  subscribe: (fn: Listener) => () => void;
  scrollTo: (target: string | number | HTMLElement, opts?: { offset?: number; immediate?: boolean }) => void;
  stop: () => void;
  start: () => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue | null>(null);

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const { motionEnabled, ready } = useMotion();
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const listeners = useRef(new Set<Listener>());
  const lastY = useRef(0);

  const emit = useCallback((y: number, velocity: number) => {
    const delta = y - lastY.current;
    const direction: ScrollState["direction"] = delta > 0 ? 1 : delta < 0 ? -1 : 0;
    lastY.current = y;
    const state: ScrollState = { y, direction, velocity };
    listeners.current.forEach((fn) => fn(state));
  }, []);

  // ---- Lenis lifecycle -----------------------------------------------------
  useEffect(() => {
    if (!ready) return;

    // Native mode: forward native scroll events.
    if (!motionEnabled) {
      const onScroll = () => emit(window.scrollY, 0);
      window.addEventListener("scroll", onScroll, { passive: true });
      lastY.current = window.scrollY;
      ScrollTrigger.refresh();
      return () => window.removeEventListener("scroll", onScroll);
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;
    lastY.current = lenis.scroll;

    const onLenisScroll = (l: Lenis) => {
      ScrollTrigger.update();
      emit(l.scroll, l.velocity);
    };
    lenis.on("scroll", onLenisScroll);

    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
      ScrollTrigger.refresh();
    };
  }, [motionEnabled, ready, emit]);

  // ---- API -----------------------------------------------------------------
  const scrollTo = useCallback<SmoothScrollContextValue["scrollTo"]>((target, opts = {}) => {
    const offset = opts.offset ?? -NAV_OFFSET;
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(target, { offset, immediate: opts.immediate, duration: 1.3 });
      return;
    }
    // Native fallback (motion off): jump without smooth animation.
    let top: number | null = null;
    if (typeof target === "number") top = target;
    else {
      const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
      if (el) top = el.getBoundingClientRect().top + window.scrollY + offset;
    }
    if (top !== null) window.scrollTo({ top, behavior: "auto" });
  }, []);

  const subscribe = useCallback((fn: Listener) => {
    listeners.current.add(fn);
    return () => {
      listeners.current.delete(fn);
    };
  }, []);

  const stop = useCallback(() => {
    lenisRef.current?.stop();
    document.documentElement.style.overflow = "hidden";
  }, []);

  const start = useCallback(() => {
    lenisRef.current?.start();
    document.documentElement.style.overflow = "";
  }, []);

  // ---- Recalculate scroll-linked positions once web fonts have swapped in ---
  useEffect(() => {
    if (typeof document === "undefined" || !document.fonts) return;
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled) ScrollTrigger.refresh();
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // ---- Hash handling on route change (e.g. /about → /#work) ---------------
  useEffect(() => {
    if (!ready) return;
    const hash = window.location.hash;
    // No hash: Next.js resets scroll natively and Lenis re-syncs from the
    // native scroll event, so nothing to do.
    if (!hash) return;
    // Wait a frame so the new page's sections are in the DOM.
    const id = window.requestAnimationFrame(() => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) scrollTo(el, { immediate: !lenisRef.current });
    });
    return () => window.cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, ready]);

  const value = useMemo<SmoothScrollContextValue>(
    () => ({ getLenis: () => lenisRef.current, subscribe, scrollTo, stop, start }),
    [subscribe, scrollTo, stop, start],
  );

  return <SmoothScrollContext.Provider value={value}>{children}</SmoothScrollContext.Provider>;
}

export function useSmoothScroll(): SmoothScrollContextValue {
  const ctx = useContext(SmoothScrollContext);
  if (!ctx) throw new Error("useSmoothScroll must be used inside <SmoothScrollProvider>");
  return ctx;
}

/** Subscribe to scroll updates (Lenis or native). Callback identity can change freely. */
export function useScrollListener(fn: Listener) {
  const { subscribe } = useSmoothScroll();
  const fnRef = useRef(fn);
  useEffect(() => {
    fnRef.current = fn;
  });
  useEffect(() => subscribe((s) => fnRef.current(s)), [subscribe]);
}
