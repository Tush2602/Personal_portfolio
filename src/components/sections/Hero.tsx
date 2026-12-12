import { existsSync } from "node:fs";
import path from "node:path";
import { siteConfig } from "@/data/site";
import { HeroContent } from "./HeroContent";

/**
 * Server wrapper: checks at build time whether Tushar's portrait exists in
 * /public. If not, the client renders the generated studio silhouette.
 */
export function Hero() {
  const portraitPath = path.join(process.cwd(), "public", siteConfig.portrait.replace(/^\//, ""));
  const hasPortrait = existsSync(portraitPath);
  return <HeroContent portraitSrc={hasPortrait ? siteConfig.portrait : null} />;
}
