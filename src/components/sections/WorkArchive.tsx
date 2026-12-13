"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, LazyMotion, domAnimation, m } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/data/projects";
import { experiments } from "@/data/experiments";
import { socials } from "@/data/site";
import { useMotion } from "@/context/MotionContext";
import { ProjectFrame } from "@/components/ui/ProjectFrame";
import styles from "./WorkArchive.module.scss";

const FILTERS = ["All", "Systems", "ML & NLP", "Data & Quant"] as const;
type Filter = (typeof FILTERS)[number];
const EASE = [0.16, 1, 0.3, 1] as const;

export function WorkArchive() {
  const [filter, setFilter] = useState<Filter>("All");
  const { motionEnabled } = useMotion();
  const dur = motionEnabled ? 0.5 : 0;

  const core = useMemo(() => (filter === "All" ? projects : projects.filter((p) => p.group === filter)), [filter]);
  const extra = useMemo(
    () => (filter === "All" ? experiments : experiments.filter((e) => e.category === filter)),
    [filter],
  );

  return (
    <div className={styles.root}>
      <div className={styles.filterBar}>
        <div className={styles.filters} role="group" aria-label="Filter projects">
          {FILTERS.map((f) => (
            <button key={f} type="button" className={styles.pill} aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
        <p className={styles.count} aria-live="polite">
          {String(core.length + extra.length).padStart(2, "0")} builds
        </p>
      </div>

      <LazyMotion features={domAnimation} strict>
        {/* ---- Core projects ---------------------------------------------- */}
        <h2 className={styles.groupLabel}>Core projects</h2>
        {core.length === 0 && <p className={styles.empty}>No core projects in this category yet.</p>}
        <m.ul layout={motionEnabled} className={styles.grid}>
          <AnimatePresence mode="popLayout" initial={false}>
            {core.map((p) => (
              <m.li
                key={p.slug}
                layout={motionEnabled}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: dur, ease: EASE }}
                className={styles.card}
                data-card
              >
                <ProjectFrame project={p} chrome={false} sizes="(max-width: 1023px) 100vw, 50vw" />
                <p className={styles.meta}>
                  <span className={styles.idx}>{p.index}</span> {p.eyebrow}
                </p>
                <h3 className={styles.title}>
                  <Link href={`/work/${p.slug}`} className={styles.stretched}>
                    {p.title}
                  </Link>
                </h3>
                <p className={styles.desc}>{p.description}</p>
                {p.highlight && <p className={styles.highlight}>{p.highlight}</p>}
              </m.li>
            ))}
          </AnimatePresence>
        </m.ul>

        {/* ---- Experiments -------------------------------------------------- */}
        <h2 className={styles.groupLabel}>Experiments &amp; explorations</h2>
        {extra.length === 0 && <p className={styles.empty}>No experiments in this category.</p>}
        <m.ul layout={motionEnabled} className={styles.rows}>
          <AnimatePresence mode="popLayout" initial={false}>
            {extra.map((e) => (
              <m.li
                key={e.id}
                layout={motionEnabled}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: dur, ease: EASE }}
              >
                <a href={e.href ?? socials.github.href} target="_blank" rel="noopener noreferrer" className={styles.row}>
                  <span className={styles.rowMeta}>{e.meta}</span>
                  <span className={styles.rowTitle}>
                    {e.title}
                    {e.placeholder && <span className={styles.slot}>Slot</span>}
                  </span>
                  <span className={styles.rowDesc}>
                    {e.description}
                    {!e.href && <span className={styles.rowNote}> · GitHub profile</span>}
                  </span>
                  <ArrowUpRight className={styles.rowArrow} size={18} strokeWidth={1.4} aria-hidden="true" />
                  <span className="sr-only"> (opens in new tab)</span>
                </a>
              </m.li>
            ))}
          </AnimatePresence>
        </m.ul>
      </LazyMotion>
    </div>
  );
}
