import { careerTargets, interests, profile, skillGroups } from "@/data/profile";
import { projects } from "@/data/projects";
import { experiments } from "@/data/experiments";
import { siteConfig, socialList } from "@/data/site";

/**
 * /llms.txt — plain-markdown profile for AI crawlers & agents (llmstxt.org).
 * Generated from the same data files as the site, so it never drifts.
 * Placeholder links (see site.ts) are omitted automatically.
 */
export const dynamic = "force-static";

export function GET() {
  const base = siteConfig.url;
  const links = socialList.filter((s) => !s.placeholder);

  const md = `# ${profile.name}

> ${profile.pitch}

${profile.name} is pursuing a ${profile.degree} (${profile.startYear}–${profile.gradYear}) at ${profile.institution}, and is from ${profile.origin}. Academic record: ${profile.jeeMainPercentile} percentile in JEE Main; CGPA ${profile.cgpa}/10. Focus: genuine machine learning and deep learning engineering, time series forecasting, quantitative research and production ML systems — not superficial AI wrappers.

## Pages

- [Home](${base}/): overview, selected work, approach, journey
- [Work](${base}/work): full project archive with filters
- [About](${base}/about): academic profile, skills matrix, career direction
- [Contact](${base}/contact): email and contact form

## Core projects

${projects.map((p) => `- [${p.title}](${base}/work/${p.slug}): ${p.description}`).join("\n")}

## Additional experiments

${experiments
  .filter((e) => !e.placeholder)
  .map((e) => `- ${e.title} (${e.category}): ${e.description}`)
  .join("\n")}

## Skills (project & learning experience)

${skillGroups.map((g) => `- ${g.label}: ${g.items.join(", ")}`).join("\n")}

## Interests

${interests.join(", ")}

## Open to

${careerTargets.map((r) => `- ${r}`).join("\n")}
${links.length ? `\n## Links\n\n${links.map((l) => `- ${l.label}: ${l.href.replace(/^mailto:/, "")}`).join("\n")}\n` : ""}`;

  return new Response(md, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
