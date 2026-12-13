"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useMotion } from "@/context/MotionContext";
import { PORTRAIT_FALLBACK_SRC } from "./portraitSilhouette";
import styles from "./HeroPortrait.module.scss";

const loadShader = () => import("./HeroPortraitShader");
const HeroPortraitShader = dynamic(loadShader, { ssr: false });

interface HeroPortraitProps {
  /** Public path of the real portrait, or null to use the generated silhouette. */
  src: string | null;
  alt: string;
}

/**
 * Static priority image (instant LCP) + WebGL halftone lattice aligned on top.
 *
 * The lattice is invisible until the visitor scrolls (progress 0 shows the
 * photo), so Three.js is only *downloaded* during idle time and only
 * *initialised* on the first scroll — keeping the main thread free while the
 * page becomes interactive. With motion OFF only the static image renders.
 */
export function HeroPortrait({ src, alt }: HeroPortraitProps) {
  const { motionEnabled, ready } = useMotion();
  const layerRef = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!ready || !motionEnabled || armed) return;

    // Warm the chunk cache when the browser is idle (no WebGL work yet).
    const hasIdle = typeof window.requestIdleCallback === "function";
    const idle = hasIdle
      ? window.requestIdleCallback(() => void loadShader(), { timeout: 4000 })
      : setTimeout(() => void loadShader(), 2500);

    const arm = () => setArmed(true);
    if (window.scrollY > 0) arm();
    window.addEventListener("scroll", arm, { passive: true, once: true });
    return () => {
      window.removeEventListener("scroll", arm);
      if (hasIdle) window.cancelIdleCallback(idle as number);
      else clearTimeout(idle as ReturnType<typeof setTimeout>);
    };
  }, [ready, motionEnabled, armed]);

  return (
    <div className={styles.frame}>
      {/* Rim glow + photo fade together as the WebGL dots take over */}
      <div ref={layerRef} className={styles.layer}>
        <div className={styles.rim} aria-hidden="true" />
        <div className={styles.image}>
          {src ? (
            <Image
              src={src}
              alt={alt}
              fill
              preload
              fetchPriority="high"
              sizes="(max-width: 767px) 78vw, 450px"
              className={styles.img}
            />
          ) : (
            // Generated studio silhouette (placeholder until the real photo is added).
            // eslint-disable-next-line @next/next/no-img-element
            <img src={PORTRAIT_FALLBACK_SRC} alt={alt} className={styles.img} fetchPriority="high" />
          )}
        </div>
      </div>

      {ready && motionEnabled && armed && <HeroPortraitShader src={src} imageRef={layerRef} />}
    </div>
  );
}
