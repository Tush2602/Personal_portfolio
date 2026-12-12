"use client";

import Link from "next/link";
import type { MouseEvent, ReactNode } from "react";
import { useAnchorNavigation } from "@/hooks/useAnchorNavigation";
import styles from "./RollLink.module.scss";

interface RollLinkProps {
  href: string;
  children: string;
  className?: string;
  /** Extra content after the rolling label (e.g. an icon) */
  trailing?: ReactNode;
  onNavigate?: () => void;
  "aria-current"?: "page" | undefined;
}

/**
 * Vertical slot-machine roll: two stacked copies of the label inside a
 * 1.25em mask. Hover translates the stack by -50%.
 */
export function RollLink({ href, children, className, trailing, onNavigate, ...rest }: RollLinkProps) {
  const handleAnchor = useAnchorNavigation(onNavigate);

  return (
    <Link
      href={href}
      className={[styles.link, className].filter(Boolean).join(" ")}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => handleAnchor(e, href)}
      aria-current={rest["aria-current"]}
    >
      <span className={styles.mask}>
        <span className={styles.stack} aria-hidden="true">
          <span className={styles.line}>{children}</span>
          <span className={styles.line}>{children}</span>
        </span>
        <span className="sr-only">{children}</span>
      </span>
      {trailing}
    </Link>
  );
}
