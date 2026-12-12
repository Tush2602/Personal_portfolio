import type { Metadata } from "next";
import { careerTargets, interests, journeyTimeline, profile, skillGroups } from "@/data/profile";
import { socials } from "@/data/site";
import { PageHeader } from "@/components/layout/PageHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { Reveal } from "@/components/ui/Reveal";
import { NextChapterSection } from "@/components/sections/NextChapterSection";
import styles from "./page.module.scss";

export const metadata: Metadata = {
  title: "About",
  description:
    "Tushar Joshi — B.Tech Electrical Engineering (2024–2028) at Punjab Engineering College, Chandigarh. Academic profile, technical skills and career direction in ML engineering, data science and quantitative research.",
  alternates: { canonical: "/about" },
};

const facts = [
  { label: "Institution", value: profile.institution },
  { label: "Degree", value: `${profile.degree} · ${profile.startYear} — ${profile.gradYear}` },
  { label: "JEE Main", value: `${profile.jeeMainPercentile} percentile` },
  { label: "CGPA", value: `${profile.cgpa} / 10` },
  { label: "From", value: profile.origin },
  { label: "Based", value: "Chandigarh, India" },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        index="About"
        label="Background & capabilities"
        descriptor="First principles & systems"
        title={
          <>
            An engineer,
            <br />
            <em>still becoming.</em>
          </>
        }
        intro={profile.bio}
      >
        <ArrowLink href={socials.resume.href}>Download resume</ArrowLink>
      </PageHeader>

      <div className={styles.page}>
        {/* ---- Academic profile ------------------------------------------- */}
        <section className={styles.section} aria-labelledby="academic-title">
          <SectionHeader index="01" title="Academic profile" descriptor="Verified record" />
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

        {/* ---- Story ----------------------------------------------------------- */}
        <section className={styles.section} aria-labelledby="story-title">
          <SectionHeader index="02" title="The story so far" descriptor="A journey in motion" />
          <div className={styles.split}>
            <h2 id="story-title" className={styles.display}>
              Mathematics first.
              <br />
              <em>Then the machines.</em>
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

        {/* ---- Skills matrix ------------------------------------------------ */}
        <section className={styles.section} aria-labelledby="skills-title">
          <SectionHeader index="03" title="Technical skills" descriptor="Project & learning experience" />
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
          <SectionHeader index="04" title="Interests & direction" descriptor="Where this is heading" />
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
              <p className={styles.note}>
                A deliberate preference for genuine ML/DL engineering over superficial AI wrappers.
              </p>
            </div>
            <div>
              <h2 className={styles.colTitle}>Target roles</h2>
              <ul className={styles.list}>
                {careerTargets.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <ArrowLink href="/work">See the work behind it</ArrowLink>
            </div>
          </div>
        </section>
      </div>

      <NextChapterSection />
    </>
  );
}
