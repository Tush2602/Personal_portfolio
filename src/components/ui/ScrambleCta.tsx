"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { ScrambleText, type ScrambleTextHandle } from "./ScrambleText";
import { useAnchorNavigation } from "@/hooks/useAnchorNavigation";
import styles from "./ScrambleCta.module.scss";

interface ScrambleCtaProps {
  href: string;
  label: string;
  /** solid = sharp outlined button that inverts; ghost = hairline + icon box */
  variant?: "solid" | "ghost";
  className?: string;
}

/** Hero CTA with character-scramble on hover / keyboard focus. */
export function ScrambleCta({ href, label, variant = "solid", className }: ScrambleCtaProps) {
  const textRef = useRef<ScrambleTextHandle>(null);
  const handleAnchor = useAnchorNavigation();
  const play = () => textRef.current?.scramble();

  return (
    <Link
      href={href}
      className={[styles.cta, styles[variant], className].filter(Boolean).join(" ")}
      onMouseEnter={play}
      onFocus={play}
      onClick={(e) => handleAnchor(e, href)}
    >
      <ScrambleText ref={textRef} text={label} className={styles.label} />
      {variant === "ghost" && (
        <span className={styles.iconBox} aria-hidden="true">
          <ArrowUpRight size={14} strokeWidth={1.6} />
        </span>
      )}
    </Link>
  );
}
