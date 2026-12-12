/**
 * SITE CONFIG — links, contact & asset paths.
 *
 * Everything in this file marked `// EDITABLE PLACEHOLDER` must be replaced
 * by Tushar before going live. Nothing here is a verified fact — verified
 * profile data lives in `profile.ts`.
 */

export const siteConfig = {
  name: "Tushar Joshi",
  shortName: "TJ",

  // EDITABLE PLACEHOLDER — set to the production domain (no trailing slash).
  url: "https://tushar-joshi.vercel.app",

  title: "Tushar Joshi — ML Engineering, Mathematical Modelling & Systems",
  description:
    "Electrical Engineering undergraduate at Punjab Engineering College, Chandigarh, building machine learning, deep learning and quantitative systems grounded in mathematics, experimentation and real engineering.",
  locale: "en_IN",

  // Social preview image is generated automatically by src/app/opengraph-image.tsx.

  // Hero portrait. If this file is missing, the hero shader generates a
  // studio silhouette fallback automatically. (EDITABLE PLACEHOLDER)
  portrait: "/images/tushar-portrait.png",
} as const;

export type SocialKey = "linkedin" | "github" | "email" | "resume";

export interface SocialLink {
  key: SocialKey;
  label: string;
  href: string;
  /** true while the value is still a placeholder — UI can flag it in dev */
  placeholder: boolean;
}

export const socials: Record<SocialKey, SocialLink> = {
  linkedin: {
    key: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/your-linkedin-handle", // EDITABLE PLACEHOLDER
    placeholder: true,
  },
  github: {
    key: "github",
    label: "GitHub",
    href: "https://github.com/your-github-username", // EDITABLE PLACEHOLDER
    placeholder: true,
  },
  email: {
    key: "email",
    label: "Email",
    href: "mailto:your.email@example.com", // EDITABLE PLACEHOLDER
    placeholder: true,
  },
  resume: {
    key: "resume",
    label: "Resume",
    href: "/resume/Tushar-Joshi-Resume.pdf", // EDITABLE PLACEHOLDER — drop PDF in /public/resume/
    placeholder: true,
  },
};

/** Plain email address (derived from the mailto above). */
export const contactEmail = socials.email.href.replace(/^mailto:/, "");

/** Ordered list used by the footer + contact page. */
export const socialList: SocialLink[] = [
  socials.linkedin,
  socials.github,
  socials.email,
  socials.resume,
];

/**
 * Contact form endpoint. Leave empty to run the form in frontend-only mode
 * (validates + opens the user's mail client).
 * EDITABLE PLACEHOLDER — e.g. "https://formspree.io/f/xxxxxxx" or an
 * internal `/api/contact` route backed by Resend.
 */
export const contactFormEndpoint = "";
