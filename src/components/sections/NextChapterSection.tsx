import Link from "next/link";
import { profile } from "@/data/profile";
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
            {profile.availability}
          </p>
          <h2 id="next-title" className={styles.display}>
            Have an interesting problem?
            <br />
            <em>Let&apos;s talk.</em>
          </h2>
          <Link href="/contact" className={styles.cta}>
            Let&apos;s connect
            <ArrowUpRight size={26} strokeWidth={1.3} aria-hidden="true" />
          </Link>
          <p className={styles.copy}>
            Whether it&apos;s a Machine Learning internship, research collaboration, technical discussion or an
            interesting project, I&apos;d love to connect. I&apos;m always open to exchanging ideas, learning from
            others and exploring opportunities to build something meaningful.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
