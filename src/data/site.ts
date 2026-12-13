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
 *   3. The custom domain (also used for local builds and the AI assistant's links)
 */
function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel =
    process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "https://tushar-joshi.online";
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
    href: "/resume/Tushar-Joshi-Resume.pdf",
    placeholder: false,
  },
  kaggle: {
    key: "kaggle",
    label: "Kaggle",
    href: "https://www.kaggle.com/tush2602",
    placeholder: false,
  },
  huggingface: {
    key: "huggingface",
    label: "Hugging Face",
    href: "https://huggingface.co/Tush2602",
    placeholder: false,
  },
  x: {
    key: "x",
    label: "X",
    href: "https://x.com/Tush2602Joshi",
    placeholder: false,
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
 * Contact form endpoint (src/app/api/contact/route.ts). Empty = frontend-only
 * mode (validates, then opens the visitor's mail client). The form also falls
 * back to the mail client when the server reports it isn't configured (503),
 * so the site works before the email env vars exist — see .env.example.
 */
export const contactFormEndpoint = "/api/contact";
