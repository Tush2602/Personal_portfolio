import { ImageResponse } from "next/og";
import { getProject, projects } from "@/data/projects";
import { OG_SIZE, OgCard, withFonts } from "@/lib/og";

// One generated social card per case study: title + its key results line.
export const alt = "Tushar Joshi — project case study";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export default async function ProjectOgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug) ?? projects[0];
  return new ImageResponse(
    (
      <OgCard
        eyebrow={`${p.index} · ${p.eyebrow.toUpperCase()}`}
        title={p.title}
        long
        subtitle={p.highlight ?? p.description}
        footer="TUSHAR JOSHI · CASE STUDY"
      />
    ),
    await withFonts(size),
  );
}
