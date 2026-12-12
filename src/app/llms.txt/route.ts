import {
  careerTargets,
  certifications,
  coursework,
  interests,
  leadership,
  profile,
  recognition,
  skillGroups,
} from "@/data/profile";
import { projects } from "@/data/projects";
import { experiments } from "@/data/experiments";
import { siteConfig, socialList } from "@/data/site";

/**
 * /llms.txt — plain-markdown profile for AI crawlers & agents (llmstxt.org).
 * Generated from the same data files as the site, so it never drifts.
 * Links still missing (placeholders in site.ts) are left out automatically.
 */
export const dynamic = "force-static";

export function GET() {
  const base = siteConfig.url;

  const projectBlock = projects
    .map((p) => {
      const lines = [`### [${p.title}](${base}/work/${p.slug})`, "", p.description, ""];
      if (p.dataset) lines.push(`- Data: ${p.dataset}`);
      if (p.results.length) lines.push(`- Results: ${p.results.map((r) => `${r.value} ${r.label}`).join("; ")}`);
      lines.push(`- Stack: ${p.stack.join(", ")}`);
      if (p.period) lines.push(`- Timeline: ${p.period}${p.status ? ` · ${p.status}` : ""}`);
      else if (p.status) lines.push(`- Status: ${p.status}`);
      return lines.join("\n");
    })
    .join("\n\n");

  const md = `# ${profile.name}

> ${profile.pitch}

${profile.summary}

- Education: ${profile.degree} with a ${profile.minor}, ${profile.institutionFull}, ${profile.startYear}–${profile.gradYear} (${profile.currentYear})
- JEE Main: ${profile.jeeMainPercentile} percentile · CGPA: ${profile.cgpa}/10
- Coursework: ${coursework.join(", ")}
- From ${profile.origin}; based in ${profile.currentCity}
- ${profile.seeking}
- ${profile.relocation}

## Pages

- [Home](${base}/): overview, selected work, approach, journey
- [Work](${base}/work): full project archive with filters
- [About](${base}/about): academic profile, recognition, skills, career direction
- [Contact](${base}/contact): email and contact form

## Core projects

${projectBlock}

## Other projects

${experiments.map((e) => `- ${e.title} (${e.category}): ${e.description}`).join("\n")}

## Recognition

${recognition.map((r) => `- ${r.year} — ${r.title}: ${r.detail}`).join("\n")}

## Certifications

${certifications.map((c) => `- ${c.issuer} — ${c.title}: ${c.detail}`).join("\n")}

## Leadership

${leadership.map((l) => `- ${l.role}, ${l.context}${l.year ? ` (${l.year})` : ""}: ${l.detail}`).join("\n")}

## Skills (project & learning experience)

${skillGroups.map((g) => `- ${g.label}: ${g.items.join(", ")}`).join("\n")}

## Interests

${interests.join(", ")}

## Target roles

${careerTargets.map((r) => `- ${r}`).join("\n")}
${socialList.length ? `\n## Links\n\n${socialList.map((l) => `- ${l.label}: ${l.href.replace(/^mailto:/, "")}`).join("\n")}\n` : ""}`;

  return new Response(md, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
