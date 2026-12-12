import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { WorkArchive } from "@/components/sections/WorkArchive";
import { NextChapterSection } from "@/components/sections/NextChapterSection";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { socials } from "@/data/site";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Project archive of Tushar Joshi — production ML pipelines, recommendation systems, quantitative finance, computer vision and data analysis builds.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <>
      <PageHeader
        index="Work"
        label="Project archive"
        descriptor="Designed. Trained. Engineered."
        title={
          <>
            Every build.
            <br />
            <em>Explained.</em>
          </>
        }
        intro="Core systems with full case studies, plus smaller experiments—filter by the kind of problem they solve."
      >
        <ArrowLink href={socials.github.href}>Explore GitHub</ArrowLink>
      </PageHeader>
      <WorkArchive />
      <NextChapterSection />
    </>
  );
}
