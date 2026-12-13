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
          {/* Thesis first in the DOM (h2 before the switcher's h3); CSS places it on the right. */}
          <Reveal className={styles.right}>
            <h2 id="person-title" className={styles.thesis}>
              {profile.thesis.slice(0, -1).map((line) => (
                <span key={line} className={styles.thesisLine}>
                  {line}
                </span>
              ))}
              <em className={styles.thesisLine}>{profile.thesis[profile.thesis.length - 1]}</em>
            </h2>
            <p className={styles.lead}>{profile.leadLine}</p>
            <p className={styles.bio}>{profile.bio}</p>
            <ArrowLink href="/about">Read my story</ArrowLink>

            <ul className={`${s.tags} ${styles.tags}`}>
              {profile.valueTags.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </Reveal>

          <Reveal className={styles.left} delay={120}>
            <PerspectiveSwitcher variant="stacked" barLabel="Three disciplines. One perspective." />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
