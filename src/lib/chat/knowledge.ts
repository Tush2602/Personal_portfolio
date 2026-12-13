import {
  achievementNotes,
  learning,
  logistics,
  mlOriginStory,
  onRequestOnly,
  personal,
  projectNotes,
  recruiterNotes,
  skillNotes,
} from "@/data/assistant";
import { projects } from "@/data/projects";
import { buildProfileMarkdown } from "@/lib/profileMarkdown";

const list = (items: string[], indent = "") => items.map((i) => `${indent}- ${i}`).join("\n");

/**
 * The chatbot's knowledge base: everything public on the site (generated from
 * src/data, same as /llms.txt but with full case studies) plus the extra,
 * assistant-only notes in src/data/assistant.ts. Server-side only.
 */
export function buildKnowledge(): string {
  const deepDives = projects
    .map((p) => {
      const n = projectNotes[p.slug];
      if (!n) return "";
      return [
        `### ${p.shortTitle} — deeper notes`,
        n.architecture ? `How it works:\n${list(n.architecture)}` : "",
        `Hardest challenges:\n${list(n.challenges)}`,
        `What he learned:\n${list(n.learnings)}`,
        `Future work: ${n.future}`,
        n.caveats ? `Accuracy rules:\n${list(n.caveats)}` : "",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .filter(Boolean)
    .join("\n\n");

  return `${buildProfileMarkdown({ detailed: true })}

## Project deep dives (portfolio order: ${projects.map((p) => p.shortTitle).join(", ")})

${deepDives}

## Personal background

- Languages: ${personal.languages.join(", ")}
- Admitted to PEC in ${personal.admissionYear}; Minor (AI) CGPA: ${personal.minorCgpa}
${personal.school.map((s) => `- ${s.level}: ${s.school}, ${s.year} — ${s.score}`).join("\n")}
- Clubs and societies at PEC:
${list(personal.clubs, "  ")}
- Outside tech:
${list(personal.hobbies, "  ")}

## How he got into Machine Learning

${mlOriginStory.join("\n\n")}

## Availability and career

- Summer 2027: ${logistics.summerInternship}
- Remote / part-time: ${logistics.remotePartTime}
- Location: ${logistics.location}
- Full-time: ${logistics.fullTime}
- Experience: ${logistics.experience}
- Response time: ${logistics.responseTime}
- Salary / stipend: ${logistics.salary}
- Company culture: ${logistics.companyCulture}
- Domains of interest: ${logistics.domains}
- Long-term goal: ${logistics.careerGoal}
- Positioning: ${logistics.positioning}

## Skills in depth

- Strongest: ${skillNotes.strongest.join("; ")}
- Currently strengthening: ${skillNotes.currentlyStrengthening.join(", ")}
${list(skillNotes.proficiencyNotes)}
- Weakness question: ${skillNotes.weaknessAnswer}

## Learning

- Courses:
${list(learning.courses, "  ")}
- Papers and concepts: ${learning.papers}
- Reinforcement learning: ${learning.reinforcementLearning}
- Open source: ${learning.openSource}

## Achievement details

${list(achievementNotes)}

## Recruiter talking points

- Why hire him: ${recruiterNotes.whyHire}
- Teamwork: ${recruiterNotes.teamwork}
- Proudest project: ${recruiterNotes.proudestProject}
- Which project shows what:
${list(recruiterNotes.projectMap, "  ")}

## Share only when explicitly asked

${onRequestOnly.phone ? `- Phone: ${onRequestOnly.phone} — only when the visitor explicitly asks for his phone number or contact details to discuss an opportunity.` : ""}
${onRequestOnly.dateOfBirth ? `- Date of birth: ${onRequestOnly.dateOfBirth} — only when directly asked for his date of birth or age.` : ""}`;
}
