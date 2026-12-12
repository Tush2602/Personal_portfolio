import { foundationTimeline, profile } from "@/data/profile";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { PerspectiveSwitcher } from "@/components/ui/PerspectiveSwitcher";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { Reveal } from "@/components/ui/Reveal";
import s from "./shared.module.scss";
import styles from "./FoundationsSection.module.scss";

export function FoundationsSection() {
  return (
    <section id="foundations" className={s.section} aria-labelledby="foundations-title">
      <div className={s.container}>
        <SectionHeader index="04" title="Technical depth & foundations" descriptor="Math. Models. Infrastructure." />

        {/* ---- Part A — lead + domain strip --------------------------------- */}
        <Reveal className={`${s.body} ${s.introSplit}`}>
          <h2 id="foundations-title" className={s.display}>
            Hype fades quickly.
            <br />
            <em>Foundations compound.</em>
          </h2>
          <p className={s.blurb}>
            Rather than stacking thin wrappers on someone else&apos;s model, the focus is on the layers that last: core
            ML and deep learning engineering, statistical learning, and the mathematical modelling underneath them.
          </p>
        </Reveal>

        <Reveal className={`${s.strip} ${styles.domainStrip}`}>
          <div className={s.stripCell}>
            <p className={s.stat}>
              05<span className={s.accent}>+</span>
            </p>
            <p className={styles.cellLabel}>Core technical domains</p>
            <p className={styles.cellCaption}>Programming, Classical ML, Deep Learning, Time Series, Deployment</p>
          </div>
          <div className={s.stripCell}>
            <p className={s.stat}>
              EE<span className={s.accent}>→AI</span>
            </p>
            <p className={styles.cellLabel}>Cross-disciplinary edge</p>
            <p className={styles.cellCaption}>Electrical Engineering systems thinking applied to ML &amp; Quant</p>
          </div>
          <div className={`${s.stripCell} ${styles.quoteCell}`}>
            <p className={styles.quoteEyebrow}>The common thread</p>
            <blockquote className={styles.quote}>
              <p>
                Understand it deeply.
                <br />
                Model it cleanly.
                <br />
                <em>Ship it reliably.</em>
              </p>
            </blockquote>
          </div>
        </Reveal>

        {/* ---- Part B — story + timeline ------------------------------------- */}
        <div className={styles.story}>
          <Reveal className={styles.storyCopy}>
            <p className={s.eyebrow}>Punjab Engineering College / Building the base</p>
            <h3 className={s.displayMd}>
              From core engineering.
              <br />
              <em>To intelligent systems.</em>
            </h3>
            <p className={s.text}>
              In {profile.startYear}, a {profile.jeeMainPercentile} percentile in JEE Main led to {profile.institution}{" "}
              and a {profile.degree}. Circuits, signals and systems built the engineering habit of modelling things
              before trusting them—alongside it, self-driven work in machine learning, deep learning and quantitative
              modelling turned that habit toward intelligent software.
            </p>
            <ArrowLink href="/about">Read full background</ArrowLink>
          </Reveal>

          <Reveal as="ol" className={styles.timeline} delay={120}>
            {foundationTimeline.map((node) => (
              <li key={node.year} className={styles.node} data-active={node.active ? "true" : "false"}>
                <span className={styles.marker} aria-hidden="true" />
                <p className={styles.year}>{node.year}</p>
                <p className={styles.nodeTitle}>{node.title}</p>
                <p className={styles.nodeBody}>{node.body}</p>
              </li>
            ))}
          </Reveal>
        </div>

        {/* ---- Part C — how the disciplines connect -------------------------- */}
        <Reveal className={styles.connect}>
          <PerspectiveSwitcher
            variant="split"
            barLabel="How the disciplines connect"
            defaultIndex={1}
            linkLabel="Explore related projects"
          />
        </Reveal>

        {/* ---- Part D — core focus pillars ----------------------------------- */}
        <Reveal className={`${s.strip} ${styles.pillars}`}>
          <div className={`${s.stripCell} ${styles.pillarIntro}`}>
            <p className={s.eyebrowLight}>Core stack</p>
            <p className={s.eyebrow}>Verifying every layer</p>
            <p className={styles.cellCaption}>
              The tools used most—chosen to understand what the model is doing, not to hide it.
            </p>
          </div>
          <div className={s.stripCell}>
            <p className={styles.pillarValue}>
              Python <span className={s.accent}>/</span> C++
            </p>
            <p className={styles.cellCaption}>Primary languages alongside SQL &amp; JS fundamentals</p>
          </div>
          <div className={s.stripCell}>
            <p className={styles.pillarValue}>
              PyTorch <span className={s.accent}>&amp;</span> Sklearn
            </p>
            <p className={styles.cellCaption}>Deep learning, tabular ML, forecasting &amp; MLOps</p>
          </div>
        </Reveal>
        <p className={styles.footnote}>
          Technologies reflect hands-on coursework and project experience—continuously refined through building and
          evaluation.
        </p>
      </div>
    </section>
  );
}
