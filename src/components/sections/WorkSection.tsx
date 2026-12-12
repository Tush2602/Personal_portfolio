import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { featuredProject, listProjects, secondaryProjects, type Project } from "@/data/projects";
import { workSubNav } from "@/data/navigation";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ProjectFrame } from "@/components/ui/ProjectFrame";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { Reveal } from "@/components/ui/Reveal";
import s from "./shared.module.scss";
import styles from "./WorkSection.module.scss";

function CardMeta({ project, titleClass }: { project: Project; titleClass: string }) {
  const href = `/work/${project.slug}`;
  return (
    <>
      <p className={styles.eyebrow}>
        <span className={s.accent}>{project.index}</span>
        {project.eyebrow}
      </p>
      <h3 className={titleClass}>
        {/* Stretched link: whole card is clickable, one accessible target */}
        <Link href={href} className={styles.stretched}>
          {project.title}
        </Link>
      </h3>
      <p className={styles.desc}>{project.description}</p>
      {project.highlight && <p className={styles.highlight}>{project.highlight}</p>}
      <span className={styles.fakeLink} aria-hidden="true">
        Explore the story <ArrowUpRight size={14} strokeWidth={1.6} />
      </span>
    </>
  );
}

export function WorkSection() {
  return (
    <section id="work" className={s.section} aria-labelledby="work-title">
      <div className={s.container}>
        <SectionHeader index="02" title="Selected work" descriptor="Designed. Trained. Engineered." />

        <Reveal className={`${s.body} ${s.introSplit}`}>
          <h2 id="work-title" className={s.display}>
            Ideas are a start.
            <br />
            <em>This is the work.</em>
          </h2>
          <p className={s.blurb}>
            From a hybrid recommender and a self-monitoring volatility forecaster to a Transformer and a neural network
            written from scratch—selected systems built to understand how intelligent software works under the hood.
          </p>
        </Reveal>

        {/* ---- 01 Featured ------------------------------------------------ */}
        <Reveal as="article" className={`${styles.card} ${styles.featured}`}>
          <div data-card className={styles.featuredInner}>
            <ProjectFrame project={featuredProject} />
            <div className={styles.featuredCopy}>
              <CardMeta project={featuredProject} titleClass={styles.titleLg} />
            </div>
          </div>
        </Reveal>

        {/* ---- 02 & 03 ---------------------------------------------------- */}
        <div className={styles.pair}>
          {secondaryProjects.map((p, i) => (
            <Reveal as="article" key={p.slug} className={styles.card} delay={i * 120}>
              <div data-card className={styles.pairInner}>
                <ProjectFrame project={p} chrome={false} sizes="(max-width: 1023px) 100vw, 50vw" />
                <div className={styles.pairCopy}>
                  <CardMeta project={p} titleClass={styles.title} />
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* ---- More ways I build ----------------------------------------- */}
        <Reveal className={styles.more}>
          <p className={s.eyebrow}>More ways I build</p>
          <ul className={styles.rows}>
            {listProjects.map((p) => (
              <li key={p.slug}>
                <Link href={`/work/${p.slug}`} className={styles.row}>
                  <span className={styles.rowEyebrow}>
                    {p.index} / {p.eyebrow}
                  </span>
                  <span className={styles.rowTitle}>{p.title}</span>
                  <ArrowUpRight className={styles.rowArrow} size={20} strokeWidth={1.4} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          <ArrowLink href="/work" arrow="right" variant="plain" className={styles.allWork}>
            Explore all work
          </ArrowLink>
        </Reveal>

        {/* ---- Sub-navigation strip --------------------------------------- */}
        <nav aria-label="Work navigation" className={styles.subnav}>
          {workSubNav.map((item) => (
            <ArrowLink key={item.href} href={item.href} variant="plain" className={styles.subnavLink}>
              {item.label}
            </ArrowLink>
          ))}
        </nav>
      </div>
    </section>
  );
}
