import Link from "next/link";
import { ArrowUpRight, Sigma, Workflow } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Reveal } from "@/components/ui/Reveal";
import s from "./shared.module.scss";
import styles from "./DirectionSection.module.scss";

/**
 * EDITABLE PLACEHOLDER — to use a real wide editorial photo in the banner,
 * set BANNER_IMAGE to e.g. "/images/direction-banner.jpg". The left scrim
 * keeps the headline readable over any photo.
 */
const BANNER_IMAGE: string | null = null;

const rows = [
  {
    icon: Sigma,
    eyebrow: "Technical foundation",
    title: "Core Mathematics, Statistics & Algorithms",
    href: "/about",
  },
  {
    icon: Workflow,
    eyebrow: "Systems engineering",
    title: "End-to-End ML Pipelines, Evaluation & Deployment",
    href: "/work",
  },
];

export function DirectionSection() {
  return (
    <section id="direction" className={s.section} aria-labelledby="direction-title">
      <div className={s.container}>
        <SectionHeader index="06" title="Direction & ambition" descriptor="From first principles to production" />
      </div>

      {/* ---- Full-bleed banner --------------------------------------------- */}
      <Reveal className={styles.banner}>
        <div
          className={styles.bannerBg}
          style={BANNER_IMAGE ? { backgroundImage: `url(${BANNER_IMAGE})` } : undefined}
          aria-hidden="true"
        >
          {!BANNER_IMAGE && <HorizonGrid />}
        </div>
        <div className={styles.scrim} aria-hidden="true" />
        <div className={`${s.container} ${styles.bannerInner}`}>
          <h2 id="direction-title" className={styles.bannerTitle}>
            Building intelligent systems.
            <br />
            <em>Open to meaningful opportunities.</em>
          </h2>
          <Link href="/contact" className={styles.pill}>
            Get in touch <ArrowUpRight size={15} strokeWidth={1.6} aria-hidden="true" />
          </Link>
        </div>
        <p className={styles.bannerTag}>Math. Code. Real systems.</p>
      </Reveal>

      {/* ---- Below banner ---------------------------------------------------- */}
      <div className={`${s.container} ${styles.below}`}>
        <Reveal className={styles.left}>
          <h3 className={s.displayMd}>
            Targeting engineering &amp; research roles.
            <br />
            <em>Where technical depth matters.</em>
          </h3>
          <p className={s.text}>
            I&apos;m actively seeking opportunities in Machine Learning Engineering, Data Science and Applied ML where I
            can work on real-world problems, develop predictive models and build intelligent systems. I&apos;m
            particularly interested in roles involving machine learning, deep learning, statistical modelling and
            end-to-end ML engineering. I&apos;m open to internships, research collaborations and opportunities to learn
            from and contribute to strong engineering teams.
          </p>
          <ul className={s.tags}>
            <li>ML Engineering</li>
            <li>Data Science</li>
            <li>Applied ML</li>
            <li>Deep Learning</li>
          </ul>
        </Reveal>

        <Reveal as="ul" className={styles.rows} delay={120}>
          {rows.map(({ icon: Icon, eyebrow, title, href }) => (
            <li key={title}>
              <Link href={href} className={styles.row}>
                <span className={styles.icon} aria-hidden="true">
                  <Icon size={16} strokeWidth={1.4} />
                </span>
                <span className={styles.rowText}>
                  <span className={s.eyebrow}>{eyebrow}</span>
                  <span className={styles.rowTitle}>{title}</span>
                </span>
                <ArrowUpRight className={styles.rowArrow} size={18} strokeWidth={1.4} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

/** Warm amber architectural grid receding to a horizon glow (right side). */
function HorizonGrid() {
  const verticals = Array.from({ length: 23 }, (_, i) => i - 11);
  const horizontals = Array.from({ length: 12 }, (_, i) => i);
  return (
    <svg className={styles.horizon} viewBox="0 0 1200 440" preserveAspectRatio="xMidYMax slice">
      <defs>
        <radialGradient id="horizonGlow" cx="0.72" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#E85D2A" stopOpacity="0.42" />
          <stop offset="0.45" stopColor="#F59E0B" stopOpacity="0.08" />
          <stop offset="1" stopColor="#050505" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="gridFade" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0.45" stopColor="#E85D2A" stopOpacity="0" />
          <stop offset="1" stopColor="#E85D2A" stopOpacity="0.5" />
        </linearGradient>
      </defs>
      <rect width="1200" height="440" fill="url(#horizonGlow)" />
      <g stroke="url(#gridFade)" strokeWidth="1">
        {verticals.map((v) => (
          <line key={`v${v}`} x1={860} y1={220} x2={860 + v * 120} y2={440} />
        ))}
        {horizontals.map((h) => {
          const y = 220 + Math.pow(h / 11, 2.2) * 220;
          return <line key={`h${h}`} x1={0} y1={y} x2={1200} y2={y} />;
        })}
      </g>
      <line x1="0" y1="220" x2="1200" y2="220" stroke="#F59E0B" strokeOpacity="0.35" />
    </svg>
  );
}
