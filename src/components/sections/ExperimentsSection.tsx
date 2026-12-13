"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, LazyMotion, domAnimation, m } from "framer-motion";
import { ArrowUpRight, LayoutGrid } from "lucide-react";
import { experimentFilters, experiments, type ExperimentFilter } from "@/data/experiments";
import { socials } from "@/data/site";
import { useMotion } from "@/context/MotionContext";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { Reveal } from "@/components/ui/Reveal";
import { ExperimentVisual } from "@/components/ui/previews/ExperimentVisual";
import s from "./shared.module.scss";
import styles from "./ExperimentsSection.module.scss";

const EASE = [0.16, 1, 0.3, 1] as const;

export function ExperimentsSection() {
  const [filter, setFilter] = useState<ExperimentFilter>("All work");
  const { motionEnabled } = useMotion();
  const visible = useMemo(
    () => (filter === "All work" ? experiments : experiments.filter((e) => e.category === filter)),
    [filter],
  );
  const dur = motionEnabled ? 0.5 : 0;

  return (
    <section id="experiments" className={s.section} aria-labelledby="experiments-title">
      <div className={s.container}>
        <SectionHeader index="05" title="Experiments & explorations" descriptor="Hypothesis. Code. Evaluation." />

        <Reveal className={`${s.body} ${s.introSplit}`}>
          <h2 id="experiments-title" className={s.display}>
            Curiosity.
            <br />
            <em>Put into practice.</em>
          </h2>
          <div className={s.blurbStack}>
            <p className={s.text}>
              Smaller builds and studies outside the core projects—each one a question about data, a model, or an
              evaluation method, answered in code.
            </p>
            <ArrowLink href={socials.github.href}>Explore GitHub</ArrowLink>
          </div>
        </Reveal>

        {/* ---- Filter bar ---------------------------------------------------- */}
        <div className={styles.filterBar}>
          <div className={styles.filters} role="group" aria-label="Filter experiments">
            {experimentFilters.map((f) => (
              <button
                key={f}
                type="button"
                className={styles.pill}
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
          <p className={styles.count} aria-live="polite">
            {String(visible.length).padStart(2, "0")} selected builds
          </p>
        </div>

        {/* ---- Grid -------------------------------------------------------------- */}
        <LazyMotion features={domAnimation} strict>
          <m.ul layout={motionEnabled} className={styles.grid}>
            <AnimatePresence mode="popLayout" initial={false}>
              {visible.map((e) => {
                const href = e.href ?? socials.github.href;
                return (
                  <m.li
                    key={e.id}
                    layout={motionEnabled}
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: dur, ease: EASE }}
                    className={styles.card}
                  >
                    <div className={styles.thumb}>
                      <ExperimentVisual kind={e.visual} />
                      <span className={styles.badge}>{e.category}</span>
                      {e.placeholder && <span className={styles.placeholder}>Slot</span>}
                    </div>
                    <p className={styles.meta}>{e.meta}</p>
                    <h3 className={styles.title}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.stretched}
                      >
                        {e.title}
                        <span className="sr-only">
                          {e.href ? "" : " — GitHub profile"} (opens in new tab)
                        </span>
                      </a>
                    </h3>
                    <p className={styles.desc}>{e.description}</p>
                    <span className={styles.inspect} aria-hidden="true">
                      {/* Honest label until the project has its own URL (data/experiments.ts) */}
                      {e.href ? "Inspect project" : "View GitHub profile"}{" "}
                      <ArrowUpRight size={13} strokeWidth={1.6} />
                    </span>
                  </m.li>
                );
              })}
            </AnimatePresence>
          </m.ul>
        </LazyMotion>

        {/* ---- 3-column strip ---------------------------------------------- */}
        <Reveal className={`${s.strip} ${styles.strip}`}>
          <div className={s.stripCell}>
            <h3 className={styles.stripTitle}>
              Different domains.
              <br />
              <em>The same rigor.</em>
            </h3>
            <p className={styles.stripText}>Applying statistical thinking across vision, NLP, and finance.</p>
          </div>
          <div className={s.stripCell}>
            <h3 className={styles.stripTitle}>
              Code, in
              <br />
              <em>the open.</em>
            </h3>
            <p className={styles.stripText}>Modular repositories, reproducible experiments, and tests.</p>
            <ArrowLink href={socials.github.href} variant="plain">
              Explore GitHub
            </ArrowLink>
          </div>
          <div className={s.stripCell}>
            <h3 className={styles.stripTitle}>
              The thinking
              <br />
              <em>behind the build.</em>
            </h3>
            <p className={styles.stripText}>Sharing engineering milestones and technical learnings.</p>
            <ArrowLink href={socials.linkedin.href} variant="plain">
              Connect on LinkedIn
            </ArrowLink>
          </div>
        </Reveal>

        {/* ---- Archive banner -------------------------------------------------- */}
        <Link href="/work" className={styles.banner}>
          <span className={styles.bannerLeft}>
            <LayoutGrid size={16} strokeWidth={1.4} aria-hidden="true" />
            View full project archive &amp; technical breakdowns
          </span>
          <ArrowUpRight size={18} strokeWidth={1.4} aria-hidden="true" className={styles.bannerArrow} />
        </Link>
      </div>
    </section>
  );
}
