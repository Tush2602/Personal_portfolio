import type { ReactNode } from "react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import styles from "./PageHeader.module.scss";

interface PageHeaderProps {
  index: string;
  label: string;
  descriptor: string;
  /** Heading content — use <br /> and <em> for the upright/italic contrast */
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
}

/** Shared opener for sub-pages (/work, /about, /contact). */
export function PageHeader({ index, label, descriptor, title, intro, children }: PageHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <SectionHeader index={index} title={label} descriptor={descriptor} />
        <div className={styles.grid}>
          <h1 className={styles.title}>{title}</h1>
          {(intro || children) && (
            <div className={styles.side}>
              {intro && <p className={styles.intro}>{intro}</p>}
              {children}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
