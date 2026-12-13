"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { socials } from "@/data/site";

/**
 * Reports two anonymous events to /api/track for the private /admin counters:
 * case-study views and résumé downloads. No cookies or identifiers; skipped
 * entirely when the browser sends Global Privacy Control.
 */
function send(body: Record<string, string>) {
  if ((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl) return;
  void fetch("/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    keepalive: true, // survives navigation (e.g. the PDF opening)
  }).catch(() => {});
}

export function StatsBeacon() {
  const pathname = usePathname();

  useEffect(() => {
    const m = /^\/work\/([a-z0-9-]+)\/?$/.exec(pathname ?? "");
    if (m) send({ event: "case_study_view", slug: m[1] });
  }, [pathname]);

  useEffect(() => {
    const resumePath = socials.resume.href;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (a && new URL((a as HTMLAnchorElement).href, location.href).pathname === resumePath) {
        send({ event: "resume_download" });
      }
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
