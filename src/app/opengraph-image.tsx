import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";
import { OG_SIZE, OgCard, withFonts } from "@/lib/og";

// Generated at build time — no image file to maintain.
export const alt = "Tushar Joshi — Machine Learning Engineer & Data Science Undergraduate";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <OgCard
        eyebrow="MACHINE LEARNING · DATA SCIENCE · PRODUCTION SYSTEMS"
        title="Tushar"
        titleEm="Joshi"
        subtitle={`${profile.degreeShort} (Minor in AI) · ${profile.institutionShort} · ${profile.startYear}–${profile.gradYear}`}
        footer="THE DATA. THE MODEL. THE INTELLIGENCE."
      />
    ),
    await withFonts(size),
  );
}
