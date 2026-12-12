import type { Metadata } from "next";
import {
  careerTargets,
  certifications,
  coursework,
  interests,
  journeyTimeline,
  leadership,
  profile,
  recognition,
  skillGroups,
} from "@/data/profile";
import { hasResume, socials } from "@/data/site";
import { PageHeader } from "@/components/layout/PageHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { Reveal } from "@/components/ui/Reveal";
import { NextChapterSection } from "@/components/sections/NextChapterSection";
import styles from "./page.module.scss";

export const metadata: Metadata = {
  title: "About",
  description:
    "Tushar Joshi — B.Tech Electrical Engineering with a Minor in AI (2024–2028) at Punjab Engineering College, Chandigarh. Academic profile, recognition, skills and career direction in ML engineering and data science.",
  alternates: { canonical: "/about" },
};

const facts = [
  { label: "Institution", value: profile.institutionFull },
  { label: "Degree", value: profile.degree },
  { label: "Minor", value: profile.minor },
  { label: "Years", value: `${profile.startYear} — ${profile.gradYear} · ${profile.currentYear}` },
  { label: "JEE Main", value: `${profile.jeeMainPercentile} percentile` },
  { label: "CGPA", value: `${profile.cgpa} / 10` },
  { label: "Coursework", value: coursework.join(", ") },
  { label: "From", value: profile.origin },
  { label: "Based", value: profile.currentCity },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        index="About"
        label="Background & capabilities"
        descriptor="Curiosity, built into systems"
        compact
        title={
          <>
            An engineer driven by curiosity,
            <br />
            <em>building intelligence through machine learning.</em>
          </>
        }
        intro={profile.bio}
      >
        {hasResume && <ArrowLink href={socials.resume.href}>Download resume</ArrowLink>}
      </PageHeader>

      <div className={styles.page}>
        {/* ---- Academic profile ------------------------------------------- */}
        <section className={styles.section} aria-labelledby="academic-title">
          <SectionHeader index="01" title="Academic profile" descriptor="The record" />
          <h2 id="academic-title" className="sr-only">
            Academic profile
          </h2>
          <Reveal as="dl" className={styles.facts}>
            {facts.map((f) => (
              <div key={f.label} className={styles.fact}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </Reveal>
        </section>

        {/* ---- Why ML --------------------------------------------------------- */}
        <section className={styles.section} aria-labelledby="why-title">
          <SectionHeader index="02" title="Why machine learning" descriptor="In my own words" />
          <div className={styles.split}>
            <h2 id="why-title" className={styles.display}>
              Teaching systems
              <br />
              <em>to learn.</em>
            </h2>
            <p className={styles.quote}>{profile.whyMl}</p>
          </div>
        </section>

        {/* ---- Story ----------------------------------------------------------- */}
        <section className={styles.section} aria-labelledby="story-title">
          <SectionHeader index="03" title="The story so far" descriptor="A journey in motion" />
          <div className={styles.split}>
            <h2 id="story-title" className={styles.display}>
              Started with curiosity.
              <br />
              <em>Kept asking why.</em>
            </h2>
            <ol className={styles.timeline}>
              {journeyTimeline.map((n) => (
                <li key={n.year} data-active={n.active ? "true" : "false"}>
                  <p className={styles.year}>{n.year}</p>
                  <div>
                    <h3 className={styles.nodeTitle}>{n.title}</h3>
                    <p className={styles.nodeBody}>{n.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---- Recognition, certifications, leadership --------------------- */}
        <section className={styles.section} aria-labelledby="recognition-title">
          <SectionHeader index="04" title="Recognition" descriptor="Competitions · scholarships · certificates" />
          <h2 id="recognition-title" className="sr-only">
            Recognition
          </h2>
          <ul className={styles.recList}>
            {recognition.map((r) => (
              <li key={r.title}>
                <span className={styles.recYear}>{r.year}</span>
                <span className={styles.recTitle}>{r.title}</span>
                <span className={styles.recDetail}>{r.detail}</span>
              </li>
            ))}
          </ul>

          <div className={styles.twoCol}>
            <div>
              <h3 className={styles.colTitle}>Certifications</h3>
              <ul className={styles.cardList}>
                {certifications.map((c) => (
                  <li key={c.title}>
                    <span className={styles.cardMeta}>{c.issuer}</span>
                    <span className={styles.cardTitle}>{c.title}</span>
                    <span className={styles.cardDetail}>{c.detail}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className={styles.colTitle}>Leadership</h3>
              <ul className={styles.cardList}>
                {leadership.map((l) => (
                  <li key={l.context}>
                    <span className={styles.cardMeta}>
                      {l.role}
                      {l.year ? ` · ${l.year}` : ""}
                    </span>
                    <span className={styles.cardTitle}>{l.context}</span>
                    <span className={styles.cardDetail}>{l.detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ---- Skills matrix ------------------------------------------------ */}
        <section className={styles.section} aria-labelledby="skills-title">
          <SectionHeader index="05" title="Technical skills" descriptor="Project & learning experience" />
          <div className={styles.split}>
            <div className={styles.skillsIntro}>
              <h2 id="skills-title" className={styles.display}>
                The toolkit.
                <br />
                <em>Honestly scoped.</em>
              </h2>
              <p className={styles.note}>
                These reflect hands-on coursework and project experience—tools used to build and evaluate real
                systems—not claims of professional seniority.
              </p>
            </div>
            <div className={styles.matrix}>
              {skillGroups.map((g) => (
                <div key={g.id} className={styles.group}>
                  <h3 className={styles.groupLabel}>{g.label}</h3>
                  <ul className={styles.chips}>
                    {g.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---- Interests & targets ---------------------------------------- */}
        <section className={styles.section} aria-labelledby="direction-title">
          <SectionHeader index="06" title="Interests & direction" descriptor="Where this is heading" />
          <div className={styles.twoCol}>
            <div>
              <h2 id="direction-title" className={styles.colTitle}>
                Areas of interest
              </h2>
              <ul className={styles.list}>
                {interests.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className={styles.colTitle}>Target roles</h2>
              <ul className={styles.list}>
                {careerTargets.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <p className={styles.note}>{profile.seeking}</p>
              <p className={styles.note}>{profile.relocation}</p>
              <ArrowLink href="/work">See the work behind it</ArrowLink>
            </div>
          </div>
        </section>
      </div>

      <NextChapterSection />
    </>
  );
}
