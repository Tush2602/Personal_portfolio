import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { heroMetrics, heroStatement } from "@/data/profile";
import styles from "./HeroMetrics.module.scss";

/** 4-column hairline metrics band directly below the hero. */
export function HeroMetrics() {
  return (
    <section className={styles.band} aria-label="At a glance">
      <div className={styles.inner}>
        <dl className={styles.grid}>
          {heroMetrics.map((m) => (
            <div key={m.label} className={styles.cell}>
              <dt className="sr-only">{m.label}</dt>
              <dd className={styles.value}>
                {m.value}
                <span className={styles.suffix}>{m.suffix}</span>
              </dd>
              <dd className={styles.label}>{m.label}</dd>
              <dd className={styles.caption}>{m.caption}</dd>
            </div>
          ))}

          <div className={`${styles.cell} ${styles.statement}`}>
            <dt className="sr-only">Approach</dt>
            <dd className={styles.statementText}>
              {heroStatement.map((line) => (
                <span key={line}>{line}</span>
              ))}
              {/* The ↗ is a real link: the whole cell opens the work archive. */}
              <Link href="/work" className={styles.statementLink} aria-label="View all work">
                <ArrowUpRight className={styles.arrow} size={20} strokeWidth={1.4} aria-hidden="true" />
              </Link>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
