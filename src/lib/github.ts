/**
 * Live GitHub repository facts for case studies (stars, forks, language,
 * last update). Cached for an hour via fetch revalidation, so a page view
 * never waits on GitHub and the unauthenticated rate limit (60/h) is plenty.
 * Optional GITHUB_TOKEN (read-only, public repos) raises that limit.
 *
 * Only repos listed in src/data/projects.ts are queried — nothing else.
 */

export interface RepoStats {
  fullName: string;
  url: string;
  stars: number;
  forks: number;
  language: string | null;
  pushedAt: string;
}

/** "https://github.com/owner/repo(/...)" → "owner/repo", else null. */
export function repoFromUrl(href: string | null | undefined): string | null {
  if (!href) return null;
  try {
    const u = new URL(href);
    if (u.hostname !== "github.com") return null;
    const [owner, repo] = u.pathname.split("/").filter(Boolean);
    if (!owner || !repo || !/^[\w.-]+$/.test(owner) || !/^[\w.-]+$/.test(repo)) return null;
    return `${owner}/${repo.replace(/\.git$/, "")}`;
  } catch {
    return null;
  }
}

export async function getRepoStats(fullName: string): Promise<RepoStats | null> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "tushar-portfolio",
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  try {
    const res = await fetch(`https://api.github.com/repos/${fullName}`, {
      headers,
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const r = (await res.json()) as {
      full_name: string;
      html_url: string;
      stargazers_count: number;
      forks_count: number;
      language: string | null;
      pushed_at: string;
      private?: boolean;
    };
    if (r.private) return null;
    return {
      fullName: r.full_name,
      url: r.html_url,
      stars: r.stargazers_count,
      forks: r.forks_count,
      language: r.language,
      pushedAt: r.pushed_at,
    };
  } catch {
    return null; // GitHub down or slow → simply show nothing
  }
}
