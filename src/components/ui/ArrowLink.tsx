"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useAnchorNavigation } from "@/hooks/useAnchorNavigation";
import styles from "./ArrowLink.module.scss";

interface ArrowLinkProps {
  href: string;
  children: ReactNode;
  /** underline = hairline editorial link; plain = no underline */
  variant?: "underline" | "plain";
  arrow?: "up-right" | "right";
  className?: string;
}

const isExternal = (href: string) => /^(https?:|mailto:)/.test(href) || href.endsWith(".pdf");

/** Editorial link: text + ↗ that nudges on hover. Handles /#anchors and externals. */
export function ArrowLink({ href, children, variant = "underline", arrow = "up-right", className }: ArrowLinkProps) {
  const handleAnchor = useAnchorNavigation();
  const Icon = arrow === "right" ? ArrowRight : ArrowUpRight;
  const cls = [styles.link, styles[variant], className].filter(Boolean).join(" ");
  const content = (
    <>
      <span>{children}</span>
      <Icon size={14} strokeWidth={1.6} aria-hidden="true" className={styles.icon} />
    </>
  );

  if (isExternal(href)) {
    const newTab = href.startsWith("http") || href.endsWith(".pdf");
    return (
      <a href={href} className={cls} {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {content}
        {newTab && <span className="sr-only"> (opens in new tab)</span>}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} onClick={(e) => handleAnchor(e, href)}>
      {content}
    </Link>
  );
}
