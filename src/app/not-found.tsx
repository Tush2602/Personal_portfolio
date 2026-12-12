import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import styles from "./not-found.module.scss";

export default function NotFound() {
  return (
    <section className={styles.wrap}>
      <p className={styles.eyebrow}>
        <span className={styles.dot} aria-hidden="true" />
        404 / Signal lost
      </p>
      <h1 className={styles.title}>
        This page
        <br />
        <em>doesn&apos;t exist.</em>
      </h1>
      <div className={styles.links}>
        <Link href="/" className={styles.primary}>
          Back home
        </Link>
        <Link href="/work" className={styles.ghost}>
          View the work <ArrowUpRight size={14} strokeWidth={1.6} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
