"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { profile } from "@/data/profile";
import { useMotion } from "@/context/MotionContext";
import { HeroPortrait } from "@/components/canvas/HeroPortrait";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { ScrambleCta } from "@/components/ui/ScrambleCta";
import styles from "./Hero.module.scss";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

interface HeroContentProps {
  portraitSrc: string | null;
}

export function HeroContent({ portraitSrc }: HeroContentProps) {
  const { motionEnabled, ready } = useMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);

  // Headline: slight upward scrub parallax as the hero scrolls away.
  useEffect(() => {
    if (!ready || !motionEnabled || !sectionRef.current || !nameRef.current) return;
    const ctx = gsap.context(() => {
      gsap.to(nameRef.current, {
        yPercent: -22,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [ready, motionEnabled]);

  return (
    <section ref={sectionRef} className={styles.hero} data-hero aria-labelledby="hero-title">
      <div className={styles.inner}>
        {/* ---- Top telemetry row ---------------------------------------- */}
        <div className={styles.telemetryTop}>
          <p className={styles.telemetryItem}>
            <span className={styles.dot} aria-hidden="true" />
            {profile.tagline}
          </p>
          <p className={styles.telemetryItem}>{profile.location}</p>
        </div>

        {/* ---- Left floating margin column (desktop) -------------------- */}
        <aside className={styles.margin} aria-label="Focus areas">
          <p className={styles.marginIndex}>
            <span className={styles.dotSmall} aria-hidden="true" />
            01 / Presence
          </p>
          <div className={styles.marginList}>
            <span className={styles.plus} aria-hidden="true">
              +
            </span>
            <ul>
              <li>Machine Learning</li>
              <li>Mathematical Modelling</li>
              <li>Production Systems</li>
            </ul>
          </div>
        </aside>

        {/* ---- Centre composition --------------------------------------- */}
        <div className={styles.stage}>
          <div className={styles.portrait}>
            <HeroPortrait src={portraitSrc} alt={`Portrait of ${profile.name}`} />
          </div>

          <ScrambleText
            as="p"
            className={styles.caption}
            text={profile.heroCaption}
            scrambleOnHover
            playOnMount
            duration={700}
          />

          <h1 id="hero-title" ref={nameRef} className={styles.name}>
            {profile.firstName} <em>{profile.lastName}</em>
          </h1>
        </div>

        <p className={styles.pitch}>{profile.pitch}</p>

        <div className={styles.ctas}>
          <ScrambleCta href="/#work" label="Explore my work" variant="solid" />
          <ScrambleCta href="/contact" label="Start a conversation" variant="ghost" />
        </div>

        {/* ---- Bottom telemetry strip ----------------------------------- */}
        <div className={styles.telemetryBottom}>
          <p className={styles.telemetryItem}>Scroll to discover ↓</p>
          <p className={`${styles.telemetryItem} ${styles.center}`}>
            {profile.degreeShort} · {profile.startYear} — {profile.gradYear}
          </p>
          <p className={styles.telemetryItem}>
            An ongoing exploration <span className={styles.accent}>+</span>
          </p>
        </div>
      </div>
    </section>
  );
}
