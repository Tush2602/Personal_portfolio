"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useRef } from "react";
import { useMotion } from "@/context/MotionContext";
import { PORTRAIT_FALLBACK_SRC } from "./portraitSilhouette";
import styles from "./HeroPortrait.module.scss";

// Three.js is only downloaded when motion is on — keeps the LCP path light.
const HeroPortraitShader = dynamic(() => import("./HeroPortraitShader"), { ssr: false });

interface HeroPortraitProps {
  /** Public path of the real portrait, or null to use the generated silhouette. */
  src: string | null;
  alt: string;
}

/**
 * Static priority image (instant LCP) + WebGL halftone lattice aligned on top.
 * With motion OFF only the static image renders.
 */
export function HeroPortrait({ src, alt }: HeroPortraitProps) {
  const { motionEnabled, ready } = useMotion();
  const layerRef = useRef<HTMLDivElement>(null);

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

      {ready && motionEnabled && <HeroPortraitShader src={src} imageRef={layerRef} />}
    </div>
  );
}
