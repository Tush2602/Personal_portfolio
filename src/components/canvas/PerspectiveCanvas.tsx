"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { PerspectiveMode } from "@/data/profile";
import { ScrambleText } from "@/components/ui/ScrambleText";
import styles from "./PerspectiveCanvas.module.scss";

const PerspectiveScene = dynamic(() => import("./PerspectiveScene"), {
  ssr: false,
  loading: () => null,
});

const MODE_DESCRIPTIONS: Record<PerspectiveMode, string> = {
  STRUCTURES: "A tilted lattice of dots undulating as a topographic wave.",
  RIPPLES: "Concentric rings of dots pulsing outward from a warm amber core.",
  CONSTELLATION: "An orbiting sphere of connected nodes ringed by tilted orbits.",
};

interface PerspectiveCanvasProps {
  mode: PerspectiveMode;
  /** Show the scrambling mono label under the canvas (default true). */
  showLabel?: boolean;
  className?: string;
}

/**
 * Point-cloud showcase that morphs between STRUCTURES / RIPPLES /
 * CONSTELLATION. The dot-grid CSS background doubles as the static fallback
 * while Three.js loads or if WebGL is unavailable.
 */
export function PerspectiveCanvas({ mode, showLabel = true, className }: PerspectiveCanvasProps) {
  const [unsupported, setUnsupported] = useState(false);

  return (
    <figure className={[styles.root, className].filter(Boolean).join(" ")}>
      <div
        className={styles.stage}
        data-fallback={unsupported ? "true" : "false"}
        role="img"
        aria-label={`${mode.toLowerCase()}: ${MODE_DESCRIPTIONS[mode]}`}
      >
        {!unsupported && <PerspectiveScene mode={mode} onUnsupported={() => setUnsupported(true)} />}
      </div>
      {showLabel && (
        <figcaption className={styles.label}>
          <ScrambleText text={mode} playOnChange duration={420} />
        </figcaption>
      )}
    </figure>
  );
}
