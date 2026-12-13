import {
  careerTargets,
  certifications,
  coursework,
  interests,
  journeyTimeline,
  leadership,
  profile,
  recognition,
  skillGroups,
} from "@/data/profile";
import { projects, type Project } from "@/data/projects";
import { experiments } from "@/data/experiments";
import { siteConfig, socialList, socials } from "@/data/site";

/**
 * Markdown profile generated from src/data — the single source of truth.
 *
 *   • summary  → /llms.txt (for AI crawlers)
 *   • detailed → the "Ask about Tushar" chatbot's knowledge (full case studies)
 *
 * Nothing here is written by hand, so the chatbot can never know a "fact" that
 * isn't on the site. Links still missing (placeholders) are left out.
 */
export function buildProfileMarkdown({ detailed = false }: { detailed?: boolean } = {}): string {
  const base = siteConfig.url;

  const projectBlock = projects.map((p) => (detailed ? projectDetailed(p, base) : projectSummary(p, base))).join("\n\n");

  const about = detailed
    ? `## About

${profile.bio}

Why machine learning: ${profile.whyMl}

## Journey

${journeyTimeline.map((t) => `- ${t.year} — ${t.title} ${t.body}`).join("\n")}

`
    : "";

  return `# ${profile.name}

> ${profile.pitch}

${profile.summary}

- Education: ${profile.degree} with a ${profile.minor}, ${profile.institutionFull}, ${profile.startYear}–${profile.gradYear} (${profile.currentYear})
- JEE Main: ${profile.jeeMainPercentile} percentile · CGPA: ${profile.cgpa}/10
- Coursework: ${coursework.join(", ")}
- From ${profile.origin}; based in ${profile.currentCity}
- ${profile.seeking}
- ${profile.relocation}

${about}## Pages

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
${socialList.length ? `\n## Links\n\n${socialList.map((l) => `- ${l.label}: ${l.href.startsWith("/") ? base + l.href : l.href.replace(/^mailto:/, "")}`).join("\n")}\n` : ""}`;
}

function projectSummary(p: Project, base: string): string {
  const lines = [`### [${p.title}](${base}/work/${p.slug})`, "", p.description, ""];
  if (p.dataset) lines.push(`- Data: ${p.dataset}`);
  if (p.results.length) lines.push(`- Results: ${p.results.map((r) => `${r.value} ${r.label}`).join("; ")}`);
  lines.push(`- Stack: ${p.stack.join(", ")}`);
  if (p.period) lines.push(`- Timeline: ${p.period}${p.status ? ` · ${p.status}` : ""}`);
  else if (p.status) lines.push(`- Status: ${p.status}`);
  return lines.join("\n");
}

function projectDetailed(p: Project, base: string): string {
  const links = p.links.filter((l) => l.href);
  const lines = [
    `### ${p.title}`,
    `Case study page: ${base}/work/${p.slug}`,
    `Category: ${p.category}`,
    "",
    p.description,
    "",
    `Problem: ${p.problem}`,
  ];
  if (p.dataset) lines.push(`Data: ${p.dataset}`);
  lines.push("Approach:", ...p.approach.map((s, i) => `  ${i + 1}. ${s}`));
  if (p.results.length) lines.push("Results:", ...p.results.map((r) => `  - ${r.value} — ${r.label}`));
  if (p.resultsNote) lines.push(`Results note: ${p.resultsNote}`);
  if (p.highlight) lines.push(`Key evidence: ${p.highlight}`);
  lines.push(`Stack: ${p.stack.join(", ")}`, `Role: ${p.role}`);
  if (p.period) lines.push(`Timeline: ${p.period}`);
  if (p.status) lines.push(`Status: ${p.status}`);
  if (links.length) lines.push(`Links: ${links.map((l) => `${l.label} — ${l.href}`).join("; ")}`);
  else lines.push(`Links: not published yet${p.linkNote ? ` (${p.linkNote})` : ""}; GitHub profile: ${socials.github.href}`);
  return lines.join("\n");
}
