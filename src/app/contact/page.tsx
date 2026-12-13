import type { Metadata } from "next";
import { ArrowUpRight, FileText, Globe } from "lucide-react";
import { socialList, type SocialKey } from "@/data/site";
import { profile } from "@/data/profile";
import { PageHeader } from "@/components/layout/PageHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { CopyEmail } from "@/components/ui/CopyEmail";
import { ContactForm } from "@/components/ui/ContactForm";
import { ArrowLink } from "@/components/ui/ArrowLink";
import styles from "./page.module.scss";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Tushar Joshi about internships, research collaborations and ML engineering, data science or quantitative research roles.",
  alternates: { canonical: "/contact" },
};

/** lucide-react v1 removed brand icons — small inline marks instead. */
function GithubMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

function LinkedinMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

const CARD_INFO: Partial<Record<SocialKey, { icon: React.ReactNode; blurb: string }>> = {
  github: { icon: <GithubMark />, blurb: "Repositories, experiments and tests." },
  linkedin: { icon: <LinkedinMark />, blurb: "Milestones and technical learnings." },
  kaggle: { icon: <Globe size={18} strokeWidth={1.4} />, blurb: "Competitions and notebooks." },
  huggingface: { icon: <Globe size={18} strokeWidth={1.4} />, blurb: "Models, datasets and demos." },
  x: { icon: <Globe size={18} strokeWidth={1.4} />, blurb: "Updates and learnings." },
  resume: { icon: <FileText size={18} strokeWidth={1.4} />, blurb: "One-page summary (PDF)." },
};

// Only links that exist (placeholders are filtered out in site.ts); email has its own block.
const cards = socialList.filter((s) => s.key !== "email").map((s) => ({ ...s, ...CARD_INFO[s.key] }));

export default function ContactPage() {
  return (
    <>
      <PageHeader
        index="Contact"
        label="Let's build something real"
        descriptor="Internships · research · roles"
        compact
        title={
          <>
            Have an interesting problem?
            <br />
            <em>Let&apos;s talk.</em>
          </>
        }
        intro="Whether it's a Machine Learning internship, research collaboration, technical discussion or an interesting project, I'd love to connect. I'm always open to exchanging ideas, learning from others and exploring opportunities to build something meaningful."
      >
        <ArrowLink href="/ask" arrow="right">
          Quick question? Ask the AI assistant
        </ArrowLink>
      </PageHeader>

      <div className={styles.page}>
        <section className={styles.direct} aria-labelledby="direct-title">
          <SectionHeader index="01" title="Write directly" descriptor="Fastest route" />
          <h2 id="direct-title" className="sr-only">
            Email
          </h2>
          <div className={styles.directBody}>
            <CopyEmail />
          </div>

          <ul className={styles.cards}>
            {cards.map((c) => (
              <li key={c.key}>
                <a href={c.href} target="_blank" rel="noopener noreferrer" className={styles.card}>
                  <span className={styles.cardIcon}>{c.icon}</span>
                  <span className={styles.cardText}>
                    <span className={styles.cardLabel}>{c.label}</span>
                    <span className={styles.cardBlurb}>{c.blurb}</span>
                  </span>
                  <ArrowUpRight size={18} strokeWidth={1.4} aria-hidden="true" className={styles.cardArrow} />
                  <span className="sr-only"> (opens in new tab)</span>
                </a>
              </li>
            ))}
          </ul>

          <dl className={styles.availability}>
            <div>
              <dt>Looking for</dt>
              <dd>{profile.seeking}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{profile.relocation}</dd>
            </div>
            <div>
              <dt>Graduation</dt>
              <dd>{profile.graduation}</dd>
            </div>
          </dl>
        </section>

        <section className={styles.formSection} aria-labelledby="form-title">
          <SectionHeader index="02" title="Send a message" descriptor="Straight to my inbox" />
          <div className={styles.formGrid}>
            <h2 id="form-title" className={styles.formTitle}>
              Tell me about
              <br />
              <em>the problem.</em>
            </h2>
            <ContactForm />
          </div>
        </section>
      </div>
    </>
  );
}
