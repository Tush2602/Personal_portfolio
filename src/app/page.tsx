import { Hero } from "@/components/sections/Hero";
import { HeroMetrics } from "@/components/sections/HeroMetrics";
import { PersonSection } from "@/components/sections/PersonSection";
import { WorkSection } from "@/components/sections/WorkSection";
import { ThinkingSection } from "@/components/sections/ThinkingSection";
import { FoundationsSection } from "@/components/sections/FoundationsSection";
import { ExperimentsSection } from "@/components/sections/ExperimentsSection";
import { DirectionSection } from "@/components/sections/DirectionSection";
import { InterludeSection } from "@/components/sections/InterludeSection";
import { NextChapterSection } from "@/components/sections/NextChapterSection";

export default function Home() {
  return (
    <>
      <Hero />
      <HeroMetrics />
      <PersonSection />
      <WorkSection />
      <ThinkingSection />
      <FoundationsSection />
      <ExperimentsSection />
      <DirectionSection />
      <InterludeSection />
      <NextChapterSection />
    </>
  );
}
