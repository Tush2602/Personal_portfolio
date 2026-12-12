"use client";

import { useCallback, type MouseEvent } from "react";
import { usePathname } from "next/navigation";
import { useSmoothScroll } from "@/components/layout/SmoothScrollProvider";

/**
 * Returns an onClick handler for links like "/#work".
 * - Already on "/": prevents navigation and scrolls (Lenis or native).
 * - Elsewhere: lets Next.js navigate; SmoothScrollProvider scrolls to the
 *   hash once the homepage mounts.
 */
export function useAnchorNavigation(onNavigate?: () => void) {
  const pathname = usePathname();
  const { scrollTo } = useSmoothScroll();

  return useCallback(
    (e: MouseEvent<HTMLAnchorElement>, href: string) => {
      onNavigate?.();
      const hashIndex = href.indexOf("#");
      if (hashIndex === -1) return;
      const path = href.slice(0, hashIndex) || "/";
      const id = href.slice(hashIndex + 1);
      if (path !== pathname || !id) return;

      const el = document.getElementById(id);
      if (!el) return;
      e.preventDefault();
      scrollTo(el);
      // Keep the URL shareable without triggering a Next navigation.
      window.history.replaceState(null, "", `#${id}`);
    },
    [pathname, scrollTo, onNavigate],
  );
}
