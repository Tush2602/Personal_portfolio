/**
 * SITE CONFIG — links, contact & asset paths.
 *
 * A social with `placeholder: true` is hidden everywhere on the site (footer,
 * menu, contact page, JSON-LD, llms.txt) until its real URL is filled in.
 */

/**
 * Production URL, resolved at build time (no trailing slash):
 *   1. NEXT_PUBLIC_SITE_URL — set this in Vercel once a custom domain exists
 *   2. Vercel's own production domain (system env var, set automatically)
 *   3. Fallback placeholder for local builds
 */
function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel =
    process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "https://tushar-joshi.vercel.app";
}

export const siteConfig = {
  name: "Tushar Joshi",
  shortName: "TJ",

  url: resolveSiteUrl(),

  title: "Tushar Joshi — Machine Learning Engineer & Data Science Undergraduate",
  description:
    "Electrical Engineering undergraduate (Minor in AI) at Punjab Engineering College, Chandigarh, building machine learning, deep learning and AI systems—grounded in mathematics, experimentation and real engineering.",
  locale: "en_IN",

  // Social preview image is generated automatically by src/app/opengraph-image.tsx.

  // Hero portrait. If this file is missing, the hero shader generates a
  // studio silhouette fallback automatically.
  portrait: "/images/tushar-portrait.png",
};

export type SocialKey = "linkedin" | "github" | "email" | "resume" | "kaggle" | "huggingface" | "x";

export interface SocialLink {
  key: SocialKey;
  label: string;
  href: string;
  /** true while the value is still missing — the link is hidden on the site */
  placeholder: boolean;
}

export const socials: Record<SocialKey, SocialLink> = {
  linkedin: {
    key: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/tushar-joshi-47a5a9311",
    placeholder: false,
  },
  github: {
    key: "github",
    label: "GitHub",
    href: "https://github.com/Tush2602",
    placeholder: false,
  },
  email: {
    key: "email",
    label: "Email",
    href: "mailto:tush2602@gmail.com",
    placeholder: false,
  },
  resume: {
    key: "resume",
    label: "Resume",
    // PENDING — drop the PDF at /public/resume/Tushar-Joshi-Resume.pdf, then set placeholder: false
    href: "/resume/Tushar-Joshi-Resume.pdf",
    placeholder: true,
  },
  kaggle: {
    key: "kaggle",
    label: "Kaggle",
    href: "", // PENDING — Kaggle profile URL
    placeholder: true,
  },
  huggingface: {
    key: "huggingface",
    label: "Hugging Face",
    href: "", // PENDING — Hugging Face profile URL
    placeholder: true,
  },
  x: {
    key: "x",
    label: "X",
    href: "", // PENDING — X (Twitter) profile URL
    placeholder: true,
  },
};

/** Plain email address (derived from the mailto above). */
export const contactEmail = socials.email.href.replace(/^mailto:/, "");

/** Ordered list used by the footer, menu and contact page — only real links. */
export const socialList: SocialLink[] = [
  socials.linkedin,
  socials.github,
  socials.kaggle,
  socials.huggingface,
  socials.x,
  socials.email,
  socials.resume,
].filter((s) => !s.placeholder);

export const hasResume = !socials.resume.placeholder;

/**
 * Contact form endpoint. Empty = frontend-only mode (validates, then opens the
 * visitor's mail client). Set to a Formspree URL or "/api/contact" later.
 */
export const contactFormEndpoint = "";
