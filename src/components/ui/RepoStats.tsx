import { getRepoStats, repoFromUrl } from "@/lib/github";
import type { Project } from "@/data/projects";
import styles from "./RepoStats.module.scss";

/**
 * Live repo facts under a case study's links. Renders nothing until the
 * project has a GitHub repository URL in src/data/projects.ts.
 */
export async function RepoStats({ project }: { project: Project }) {
  const repo = project.links.map((l) => repoFromUrl(l.href)).find(Boolean);
  if (!repo) return null;
  const s = await getRepoStats(repo);
  if (!s) return null;

  const updated = new Date(s.pushedAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" });
  return (
    <p className={styles.stats}>
      <span>GitHub</span>
      <span>★ {s.stars}</span>
      <span>{s.forks} forks</span>
      {s.language && <span>{s.language}</span>}
      <span>Updated {updated}</span>
    </p>
  );
}
