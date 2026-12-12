import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import s from "./shared.module.scss";
import styles from "./NextChapterSection.module.scss";

export function NextChapterSection() {
  return (
    <section id="contact-cta" className={`${s.section} ${styles.section}`} aria-labelledby="next-title">
      <div className={styles.glow} aria-hidden="true" />
      <div className={s.container}>
        <SectionHeader index="07" title="The next chapter" descriptor="Let's build something real" />

        <Reveal className={`${s.body} ${styles.content}`}>
          <p className={styles.eyebrow}>
            <span className={styles.dot} aria-hidden="true" />
            Open to internships, research &amp; engineering conversations
          </p>
          <h2 id="next-title" className={styles.display}>
            Something great
            <br />
            starts with <em>a hello.</em>
          </h2>
          <Link href="/contact" className={styles.cta}>
            Let&apos;s connect
            <ArrowUpRight size={26} strokeWidth={1.3} aria-hidden="true" />
          </Link>
          <p className={styles.copy}>
            Machine learning engineering, data science, quantitative research, or challenging technical
            collaborations—if our interests overlap, I&apos;d love to hear from you.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
