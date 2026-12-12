import styles from "./SectionHeader.module.scss";

interface SectionHeaderProps {
  /** "01" … "07" or "INTERLUDE" */
  index: string;
  title: string;
  descriptor: string;
  className?: string;
}

/**
 * Standard section opener:
 *   ───────────────────────────────────────────── (1px hairline)
 *   ■ 01 / THE PERSON BEHIND THE WORK      A CONNECTED PERSPECTIVE
 */
export function SectionHeader({ index, title, descriptor, className }: SectionHeaderProps) {
  return (
    <div className={[styles.header, className].filter(Boolean).join(" ")}>
      <p className={styles.left}>
        <span className={styles.square} aria-hidden="true" />
        <span>
          {index} <span className={styles.slash}>/</span> {title}
        </span>
      </p>
      <p className={styles.right}>{descriptor}</p>
    </div>
  );
}
