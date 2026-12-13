import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { AppProviders } from "@/components/layout/AppProviders";
import { StatsBeacon } from "@/components/layout/StatsBeacon";
import { MOTION_BOOT_SCRIPT } from "@/context/MotionContext";
import { siteConfig, socialList } from "@/data/site";
import { certifications, interests, profile, recognition } from "@/data/profile";
import "@/styles/globals.scss";

const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: `%s — ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  keywords: [
    "Tushar Joshi",
    "Machine Learning Engineer",
    "Data Scientist",
    "Punjab Engineering College",
    "PEC Chandigarh",
    "Electrical Engineering",
    "Deep Learning",
    "Data Science",
    "Amazon ML Challenge",
    "Time Series Forecasting",
    "MLOps",
    "Portfolio",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    locale: siteConfig.locale,
    url: "/",
    siteName: siteConfig.name,
    title: siteConfig.title,
    description: siteConfig.description,
    firstName: profile.firstName,
    lastName: profile.lastName,
    // Image comes from src/app/opengraph-image.tsx (generated at build time).
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  category: "technology",
};

export const viewport: Viewport = {
  themeColor: "#050505",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

// Structured data: Person (only links that are no longer placeholders).
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: siteConfig.url,
  jobTitle: "B.Tech Electrical Engineering student (Minor in AI) · Machine Learning",
  description: siteConfig.description,
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: profile.institutionFull,
  },
  award: [
    ...recognition.map((r) => `${r.title} (${r.year}) — ${r.detail}`),
    ...certifications.map((c) => `${c.issuer} — ${c.title}: ${c.detail}`),
  ],
  homeLocation: { "@type": "Place", name: profile.origin },
  knowsAbout: interests,
  sameAs: socialList.filter((s) => !s.placeholder && s.href.startsWith("http")).map((s) => s.href),
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: siteConfig.name,
  url: siteConfig.url,
  description: siteConfig.description,
  inLanguage: "en",
  author: { "@type": "Person", name: profile.name },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-motion="on"
      className={`${serif.variable} ${sans.variable} ${mono.variable}`}
      // data-motion is corrected pre-paint by MOTION_BOOT_SCRIPT
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_BOOT_SCRIPT }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />
        {/* Without JavaScript, scroll-reveal content must still be visible. */}
        <noscript>
          <style>{`[data-shown]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <link rel="alternate" type="text/markdown" href="/llms.txt" title="LLM-readable profile" />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <AppProviders>
          <main id="main" tabIndex={-1}>
            {children}
          </main>
        </AppProviders>
        {/* Vercel Web Analytics — cookieless page views; inactive until enabled on a Vercel deployment. */}
        <Analytics />
        <StatsBeacon />
      </body>
    </html>
  );
}
