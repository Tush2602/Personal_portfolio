"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * IntersectionObserver gate. Returns true while the element is (nearly)
 * on screen — used to pause WebGL render loops when off-screen.
 */
export function useInView<T extends Element>(
  ref: RefObject<T | null>,
  { rootMargin = "160px 0px", threshold = 0 }: { rootMargin?: string; threshold?: number } = {},
): boolean {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin,
      threshold,
    });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin, threshold]);

  return inView;
}
