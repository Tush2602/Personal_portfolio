"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { perspectives as defaultPerspectives, type Perspective } from "@/data/profile";
import { PerspectiveCanvas } from "@/components/canvas/PerspectiveCanvas";
import { ArrowLink } from "./ArrowLink";
import styles from "./PerspectiveSwitcher.module.scss";

interface PerspectiveSwitcherProps {
  /** stacked = Section 01 (canvas above tabs); split = Section 04C (copy left, canvas right) */
  variant: "stacked" | "split";
  barLabel: string;
  defaultIndex?: number;
  /** Override link label for every tab */
  linkLabel?: string;
  /** Tab content (defaults to the Section 01 perspectives) */
  items?: Perspective[];
}

export function PerspectiveSwitcher({
  variant,
  barLabel,
  defaultIndex = 0,
  linkLabel,
  items: perspectives = defaultPerspectives,
}: PerspectiveSwitcherProps) {
  const [active, setActive] = useState(defaultIndex);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const uid = useId();
  const current = perspectives[active];

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const n = perspectives.length;
    let next = active;
    if (e.key === "ArrowRight") next = (active + 1) % n;
    if (e.key === "ArrowLeft") next = (active - 1 + n) % n;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = n - 1;
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  const bar = (
    <div className={styles.bar}>
      <p>{barLabel}</p>
      <p aria-live="polite">
        <span className={styles.barActive}>{String(active + 1).padStart(2, "0")}</span> / 03
      </p>
    </div>
  );

  const tabs = (
    <div className={styles.tabs} role="tablist" aria-label="Choose a perspective" onKeyDown={onKeyDown}>
      {perspectives.map((p, i) => (
        <button
          key={p.id}
          ref={(el) => {
            tabRefs.current[i] = el;
          }}
          type="button"
          role="tab"
          id={`${uid}-tab-${p.id}`}
          aria-selected={i === active}
          aria-controls={`${uid}-panel`}
          tabIndex={i === active ? 0 : -1}
          className={styles.tab}
          data-active={i === active ? "true" : "false"}
          onClick={() => setActive(i)}
        >
          <span>{p.tab}</span>
          <ArrowUpRight size={11} strokeWidth={1.6} aria-hidden="true" className={styles.tabArrow} />
        </button>
      ))}
    </div>
  );

  const panel = (
    <div
      className={styles.panel}
      role="tabpanel"
      id={`${uid}-panel`}
      aria-labelledby={`${uid}-tab-${current.id}`}
    >
      <div key={current.id} className={styles.panelInner}>
        <h3 className={variant === "split" ? styles.headlineLg : styles.headline}>{current.headline}</h3>
        <p className={styles.copy}>{current.body}</p>
        <ArrowLink href={current.href}>{linkLabel ?? current.linkLabel}</ArrowLink>
      </div>
      <p className={styles.prompt}>Choose a perspective.</p>
    </div>
  );

  if (variant === "split") {
    return (
      <div className={`${styles.root} ${styles.split}`}>
        {bar}
        <div className={styles.splitGrid}>
          <div className={styles.splitCopy}>
            {tabs}
            {panel}
          </div>
          <PerspectiveCanvas mode={current.mode} />
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.root} ${styles.stacked}`}>
      {bar}
      <PerspectiveCanvas mode={current.mode} />
      {tabs}
      {panel}
    </div>
  );
}
