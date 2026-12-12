import { journeyTimeline } from "@/data/profile";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import s from "./shared.module.scss";
import styles from "./InterludeSection.module.scss";

export function InterludeSection() {
  return (
    <section id="interlude" className={s.section} aria-labelledby="interlude-title">
      <div className={s.container}>
        <SectionHeader index="Interlude" title="Still becoming" descriptor="A journey in motion" />

        <div className={`${s.body} ${styles.grid}`}>
          <div className={styles.left}>
            <h2 id="interlude-title" className={styles.display}>
              Started with curiosity.
              <br />
              <em>Kept asking why.</em>
            </h2>
          </div>

          <ol className={styles.timeline}>
            {journeyTimeline.map((node, i) => (
              <Reveal
                as="li"
                key={node.year}
                delay={i * 80}
                className={styles.node}
              >
                <span
                  className={styles.dot}
                  data-active={node.active ? "true" : "false"}
                  data-next={node.year === "Next" ? "true" : "false"}
                  aria-hidden="true"
                />
                <p className={styles.year} data-active={node.active ? "true" : "false"}>
                  {node.year}
                </p>
                <h3 className={styles.title}>{node.title}</h3>
                <p className={styles.body}>{node.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
