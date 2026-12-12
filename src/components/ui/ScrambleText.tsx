"use client";

import { forwardRef, useImperativeHandle, type ElementType } from "react";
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

/**
 * Accessible scramble: screen readers get the real text, sighted users see
 * the animated glyphs. Parents can trigger via ref (e.g. button hover).
 */
export const ScrambleText = forwardRef<ScrambleTextHandle, ScrambleTextProps>(function ScrambleText(
  { text, as: Tag = "span", className, scrambleOnHover = false, ...options },
  ref,
) {
  const { display, scramble } = useScrambleText(text, options);
  useImperativeHandle(ref, () => ({ scramble }), [scramble]);

  return (
    <Tag className={className} onMouseEnter={scrambleOnHover ? scramble : undefined}>
      <span aria-hidden="true">{display}</span>
      <span className="sr-only">{text}</span>
    </Tag>
  );
});
