import { profile } from "@/data/profile";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { PerspectiveSwitcher } from "@/components/ui/PerspectiveSwitcher";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { Reveal } from "@/components/ui/Reveal";
import s from "./shared.module.scss";
import styles from "./PersonSection.module.scss";

export function PersonSection() {
  return (
    <section id="person" className={s.section} aria-labelledby="person-title">
      <div className={s.container}>
        <SectionHeader index="01" title="The person behind the work" descriptor="A connected perspective" />

        <div className={`${s.body} ${styles.grid}`}>
          <Reveal className={styles.left}>
            <PerspectiveSwitcher variant="stacked" barLabel="Three disciplines. One perspective." />
          </Reveal>

          <Reveal className={styles.right} delay={120}>
            <h2 id="person-title" className={styles.thesis}>
              Mathematics is
              <br />
              the starting point.
              <br />
              <em>Systems are the point.</em>
            </h2>
            <p className={styles.lead}>{profile.leadLine}</p>
            <p className={styles.bio}>{profile.bio}</p>
            <ArrowLink href="/about">Read my story</ArrowLink>

            <ul className={`${s.tags} ${styles.tags}`}>
              <li>Mathematical rigor.</li>
              <li>First-principles ML.</li>
              <li>Production mindset.</li>
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
