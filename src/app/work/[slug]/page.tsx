import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getProject, projects } from "@/data/projects";
import { siteConfig } from "@/data/site";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ProjectFrame } from "@/components/ui/ProjectFrame";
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
  };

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

          <dl className={styles.facts}>
            <div>
              <dt>Category</dt>
              <dd>{project.category}</dd>
            </div>
            <div>
              <dt>Stack</dt>
              <dd>{project.stack.join(" · ")}</dd>
            </div>
            <div>
              <dt>Links</dt>
              <dd className={styles.linkButtons}>
                <ProjectLinkButton href={project.links.github} label="GitHub repository" />
                <ProjectLinkButton href={project.links.demo} label="Live demo" />
              </dd>
            </div>
          </dl>
        </header>

        <div className={styles.visual}>
          <ProjectFrame project={project} sizes="(max-width: 1320px) 100vw, 1320px" />
        </div>

        <CaseSection index="01" title="Context" descriptor="Why this exists" paragraphs={project.context} />
        <CaseSection
          index="02"
          title="Architecture & approach"
          descriptor="How it works"
          paragraphs={project.approach}
        />

        <section className={styles.section} aria-labelledby="stack-title">
          <SectionHeader index="03" title="Stack & engineering practice" descriptor="How it was built" />
          <div className={styles.sectionGrid}>
            <h2 id="stack-title" className={styles.sectionTitle}>
              Built to be <em>understood.</em>
            </h2>
            <div className={styles.sectionBody}>
              <p className={styles.stackStrip}>{project.stack.join(" · ")}</p>
              <ul className={styles.practice}>
                {project.practice.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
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

function CaseSection({
  index,
  title,
  descriptor,
  paragraphs,
}: {
  index: string;
  title: string;
  descriptor: string;
  paragraphs: string[];
}) {
  const id = `case-${index}`;
  return (
    <section className={styles.section} aria-labelledby={id}>
      <SectionHeader index={index} title={title} descriptor={descriptor} />
      <div className={styles.sectionGrid}>
        <h2 id={id} className={styles.sectionTitle}>
          {title}
        </h2>
        <div className={styles.sectionBody}>
          {paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </div>
    </section>
  );
}

/** EDITABLE PLACEHOLDER links live in projects.ts → `links`. */
function ProjectLinkButton({ href, label }: { href: string | null; label: string }) {
  if (!href) {
    return (
      <span className={styles.linkPending} title="Add this URL in src/data/projects.ts">
        {label} — coming soon
      </span>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={styles.linkButton}>
      {label} <ArrowUpRight size={14} strokeWidth={1.6} aria-hidden="true" />
    </a>
  );
}
