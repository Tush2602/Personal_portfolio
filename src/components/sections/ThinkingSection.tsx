"use client";

import { useId, useState } from "react";
import { AnimatePresence, LazyMotion, domAnimation, m } from "framer-motion";
import { disciplines } from "@/data/profile";
import { useMotion } from "@/context/MotionContext";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { Reveal } from "@/components/ui/Reveal";
import s from "./shared.module.scss";
import styles from "./ThinkingSection.module.scss";

const EASE = [0.16, 1, 0.3, 1] as const;

export function ThinkingSection() {
  const [open, setOpen] = useState(0); // one panel always open
  const { motionEnabled } = useMotion();
  const uid = useId();
  const active = disciplines[open];
  const dur = motionEnabled ? 0.55 : 0;

  return (
    <section id="thinking" className={s.section} aria-labelledby="thinking-title">
      <div className={s.container}>
        <SectionHeader index="03" title="How I think & work" descriptor="Depth meets rigor" />

        <div className={`${s.body} ${styles.grid}`}>
          {/* ---- Left: synced process steps ---------------------------------- */}
          <Reveal className={styles.left}>
            <h2 id="thinking-title" className={s.display}>
              How I work.
              <br />
              <em>From theory to system.</em>
            </h2>
            <p className={styles.sub}>Choose a discipline. Follow the thinking.</p>

            <div className={styles.process} aria-live="polite">
              <p key={`eb-${open}`} className={`${styles.activeEyebrow} ${styles.swap}`}>
                <span className={styles.square} aria-hidden="true" />
                {active.domain}
              </p>
              <ol key={`steps-${open}`} className={`${styles.steps} ${styles.swap}`}>
                {active.steps.map((step, i) => (
                  <li key={step} style={{ animationDelay: `${i * 70}ms` }}>
                    <span className={styles.badge}>{String(i + 1).padStart(2, "0")}</span>
                    <span className={styles.stepName}>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <ArrowLink href="/#work">Explore the engineering</ArrowLink>
          </Reveal>

          {/* ---- Right: accordion -------------------------------------------- */}
          <Reveal className={styles.accordion} delay={120}>
            <LazyMotion features={domAnimation} strict>
              {disciplines.map((d, i) => {
                const isOpen = i === open;
                const headId = `${uid}-h-${i}`;
                const panelId = `${uid}-p-${i}`;
                return (
                  <div key={d.index} className={styles.item} data-open={isOpen ? "true" : "false"}>
                    <h3>
                      <button
                        type="button"
                        id={headId}
                        className={styles.head}
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => setOpen(i)}
                      >
                        <span className={styles.headText}>
                          <span className={styles.headEyebrow}>
                            {d.index} / {d.domain}
                          </span>
                          <span className={styles.headTitle}>{d.title}</span>
                        </span>
                        <span className={styles.sign} aria-hidden="true">
                          {isOpen ? "—" : "+"}
                        </span>
                      </button>
                    </h3>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <m.div
                          key="panel"
                          id={panelId}
                          role="region"
                          aria-labelledby={headId}
                          className={styles.panelWrap}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: dur, ease: EASE }}
                        >
                          <div className={styles.panel}>
                            <p className={styles.panelBody}>{d.body}</p>
                            <p className={styles.stack}>{d.stack.join(" · ")}</p>
                            <ArrowLink href="/about">Background & full capabilities</ArrowLink>
                          </div>
                        </m.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </LazyMotion>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
