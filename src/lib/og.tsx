/**
 * Shared renderer for generated social-preview images (next/og).
 *
 * Tries to load Instrument Serif from Google Fonts at build time so the card
 * matches the site. If the network is unavailable the image still builds with
 * the default font — it never fails the build.
 */

export const OG_SIZE = { width: 1200, height: 630 };

type FontDef = { name: string; data: ArrayBuffer; style: "normal" | "italic"; weight: 400 };

let fontCache: Promise<FontDef[]> | null = null;

async function fetchFace(italic: boolean): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch(
      `https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@${italic ? 1 : 0}&display=swap`,
      { cache: "force-cache" },
    ).then((r) => (r.ok ? r.text() : ""));
    // Without a modern User-Agent, Google serves TrueType — what next/og needs.
    const url = css.match(/src:\s*url\(([^)]+)\)\s*format\('(?:truetype|opentype)'\)/)?.[1];
    if (!url) return null;
    const res = await fetch(url, { cache: "force-cache" });
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}

export function loadSerif(): Promise<FontDef[]> {
  fontCache ??= Promise.all([fetchFace(false), fetchFace(true)]).then(([normal, italic]) => {
    const fonts: FontDef[] = [];
    if (normal) fonts.push({ name: "Instrument Serif", data: normal, style: "normal", weight: 400 });
    if (italic) fonts.push({ name: "Instrument Serif", data: italic, style: "italic", weight: 400 });
    return fonts;
  });
  return fontCache;
}

/** ImageResponse options: Instrument Serif when it loaded, else the default font. */
export async function withFonts(size: { width: number; height: number }) {
  const fonts = await loadSerif();
  return fonts.length ? { ...size, fonts } : size; // an empty list breaks rendering
}

interface CardProps {
  eyebrow: string;
  /** Upright part of the headline */
  title: string;
  /** Italic part of the headline (optional) */
  titleEm?: string;
  subtitle: string;
  footer: string;
  /** Smaller headline for long project titles */
  long?: boolean;
}

/** The card itself — dark editorial frame matching the site. */
export function OgCard({ eyebrow, title, titleEm, subtitle, footer, long }: CardProps) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px 72px",
        background:
          "radial-gradient(ellipse 60% 55% at 85% 100%, rgba(232,93,42,0.32), rgba(5,5,5,0) 70%), #050505",
        color: "#F4F3EE",
        fontFamily: "Instrument Serif, serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 20, letterSpacing: 4, color: "#9A9890", fontFamily: "sans-serif" }}>
        <div style={{ width: 10, height: 10, borderRadius: 10, background: "#E85D2A" }} />
        {eyebrow}
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            fontSize: long ? 76 : 148,
            lineHeight: long ? 1.05 : 1,
            letterSpacing: long ? -1.5 : -4,
            maxWidth: 1060,
          }}
        >
          {title}
          {titleEm && <span style={{ fontStyle: "italic" }}>&nbsp;{titleEm}</span>}
        </div>
        <div style={{ display: "flex", marginTop: 28, fontSize: 30, color: "#B8B6AE", maxWidth: 980, lineHeight: 1.35, fontFamily: "sans-serif" }}>
          {subtitle}
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, letterSpacing: 4, color: "#807E78", fontFamily: "sans-serif" }}>
        <span>{footer}</span>
        <span style={{ color: "#E85D2A" }}>↗</span>
      </div>
    </div>
  );
}
