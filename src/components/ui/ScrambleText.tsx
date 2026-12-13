"use client";

import { forwardRef, useImperativeHandle, type CSSProperties, type ElementType } from "react";
import { useScrambleText, type ScrambleOptions } from "@/hooks/useScrambleText";

export interface ScrambleTextHandle {
  scramble: () => void;
}

interface ScrambleTextProps extends ScrambleOptions {
  text: string;
  as?: ElementType;
  className?: string;
  /** Scramble when this element itself is hovered */
  scrambleOnHover?: boolean;
}

const BLOCK_TAGS = new Set(["p", "div", "h1", "h2", "h3", "h4", "figcaption", "li"]);

/**
 * Accessible scramble: screen readers get the real text, sighted users see the
 * animated glyphs. The real text is laid out invisibly to reserve the exact
 * space, and the glyphs are painted on top — so scrambling never changes the
 * element's size (no layout shift, no button-width jitter).
 */
export const ScrambleText = forwardRef<ScrambleTextHandle, ScrambleTextProps>(function ScrambleText(
  { text, as: Tag = "span", className, scrambleOnHover = false, ...options },
  ref,
) {
  const { display, scramble } = useScrambleText(text, options);
  useImperativeHandle(ref, () => ({ scramble }), [scramble]);

  const box: CSSProperties = {
    position: "relative",
    display: typeof Tag === "string" && BLOCK_TAGS.has(Tag) ? "block" : "inline-block",
  };

  return (
    <Tag className={className} onMouseEnter={scrambleOnHover ? scramble : undefined}>
      <span style={box} aria-hidden="true">
        <span style={{ visibility: "hidden" }}>{text}</span>
        <span style={{ position: "absolute", inset: 0 }}>{display}</span>
      </span>
      <span className="sr-only">{text}</span>
    </Tag>
  );
});
