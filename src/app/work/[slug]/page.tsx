import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getProject, projects, type Project } from "@/data/projects";
import { siteConfig, socials } from "@/data/site";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ProjectFrame } from "@/components/ui/ProjectFrame";
import { RepoStats } from "@/components/ui/RepoStats";
import { NextChapterSection } from "@/components/sections/NextChapterSection";
import styles from "./page.module.scss";

interface Params {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return {
    title: project.shortTitle,
    description: project.description,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      title: `${project.title} — ${siteConfig.name}`,
      description: project.description,
      url: `/work/${project.slug}`,
      type: "article",
    },
  };
}

export default async function CaseStudyPage({ params }: Params) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const i = projects.findIndex((p) => p.slug === project.slug);
  const next = projects[(i + 1) % projects.length];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.description,
    author: { "@type": "Person", name: siteConfig.name },
    url: `${siteConfig.url}/work/${project.slug}`,
    keywords: project.stack.join(", "),
    ...(project.period ? { temporalCoverage: project.period } : {}),
  };

  const facts = [
    { label: "Category", value: project.category },
    { label: "Timeline", value: project.period },
    { label: "Role", value: project.role },
    { label: "Status", value: project.status },
  ].filter((f): f is { label: string; value: string } => Boolean(f.value));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <article className={styles.article}>
        <header className={styles.header}>
          <Link href="/work" className={styles.back}>
            <ArrowLeft size={14} strokeWidth={1.6} aria-hidden="true" /> All work
          </Link>
          <p className={styles.eyebrow}>
            <span className={styles.idx}>{project.index}</span> {project.eyebrow}
          </p>
          <h1 className={styles.title}>{project.title}</h1>
          <p className={styles.lede}>{project.description}</p>

          <dl className={styles.facts} style={{ ["--cols" as string]: facts.length }}>
            {facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>

          <ProjectLinks project={project} />
          <RepoStats project={project} />
        </header>

        <div className={styles.visual}>
          <ProjectFrame project={project} sizes="(max-width: 1320px) 100vw, 1320px" />
        </div>

        {/* 01 — Problem & data */}
        <section className={styles.section} aria-labelledby="case-problem">
          <SectionHeader index="01" title="Problem & data" descriptor="Why this exists" />
          <div className={styles.sectionGrid}>
            <h2 id="case-problem" className={styles.sectionTitle}>
              The <em>problem.</em>
            </h2>
            <div className={styles.sectionBody}>
              <p className={styles.problem}>{project.problem}</p>
              {project.dataset && (
                <div className={styles.dataset}>
                  <p className={styles.label}>Data</p>
                  <p>{project.dataset}</p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 02 — Architecture & approach */}
        <section className={styles.section} aria-labelledby="case-approach">
          <SectionHeader index="02" title="Architecture & approach" descriptor="How it works" />
          <div className={styles.sectionGrid}>
            <h2 id="case-approach" className={styles.sectionTitle}>
              How it <em>works.</em>
            </h2>
            <ol className={styles.steps}>
              {project.approach.map((step, n) => (
                <li key={step}>
                  <span className={styles.stepNo}>{String(n + 1).padStart(2, "0")}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 03 — Results */}
        {project.results.length > 0 && (
          <section className={styles.section} aria-labelledby="case-results">
            <SectionHeader index="03" title="Results" descriptor="Measured, not estimated" />
            <h2 id="case-results" className="sr-only">
              Results
            </h2>
            <dl className={styles.results}>
              {project.results.map((r) => (
                <div key={r.label} className={styles.result}>
                  <dt className={styles.resultLabel}>{r.label}</dt>
                  <dd className={styles.resultValue}>{r.value}</dd>
                </div>
              ))}
            </dl>
            {project.resultsNote && <p className={styles.resultsNote}>{project.resultsNote}</p>}
          </section>
        )}

        {/* 04 — Stack */}
        <section className={styles.section} aria-labelledby="case-stack">
          <SectionHeader
            index={project.results.length > 0 ? "04" : "03"}
            title="Stack & ownership"
            descriptor="How it was built"
          />
          <div className={styles.sectionGrid}>
            <h2 id="case-stack" className={styles.sectionTitle}>
              Built with <em>care.</em>
            </h2>
            <div className={styles.sectionBody}>
              <ul className={styles.chips}>
                {project.stack.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <p>{project.role}</p>
            </div>
          </div>
        </section>

        <nav className={styles.nextNav} aria-label="Next project">
          <Link href={`/work/${next.slug}`} className={styles.next}>
            <span className={styles.nextLabel}>Next project</span>
            <span className={styles.nextTitle}>{next.title}</span>
            <ArrowUpRight size={24} strokeWidth={1.3} aria-hidden="true" className={styles.nextArrow} />
          </Link>
        </nav>
      </article>

      <NextChapterSection />
    </>
  );
}

/** Real links as buttons; until URLs exist, a note and/or the GitHub profile. */
function ProjectLinks({ project }: { project: Project }) {
  const real = project.links.filter((l): l is { label: string; href: string } => Boolean(l.href));
  return (
    <div className={styles.linkRow}>
      {real.map((l) => (
        <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className={styles.linkButton}>
          {l.label} <ArrowUpRight size={14} strokeWidth={1.6} aria-hidden="true" />
          <span className="sr-only"> (opens in new tab)</span>
        </a>
      ))}
      {real.length === 0 && (
        <>
          {project.linkNote && <p className={styles.linkNote}>{project.linkNote}</p>}
          <a href={socials.github.href} target="_blank" rel="noopener noreferrer" className={styles.linkButton}>
            More on GitHub <ArrowUpRight size={14} strokeWidth={1.6} aria-hidden="true" />
            <span className="sr-only"> (opens in new tab)</span>
          </a>
        </>
      )}
    </div>
  );
}
