"use client";

import type { ReactNode } from "react";
import { MotionProvider } from "@/context/MotionContext";
import { SmoothScrollProvider } from "./SmoothScrollProvider";
import { FloatingNavbar } from "./FloatingNavbar";
import { Footer } from "./Footer";
import { MotionToggle } from "@/components/ui/MotionToggle";

/**
 * Client-side shell: motion state → smooth scroll → persistent chrome.
 * Page content (server components) is passed through as children.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <MotionProvider>
      <SmoothScrollProvider>
        <FloatingNavbar />
        {children}
        <Footer />
        <MotionToggle />
      </SmoothScrollProvider>
    </MotionProvider>
  );
}
