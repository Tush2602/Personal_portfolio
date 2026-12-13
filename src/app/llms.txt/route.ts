import { buildProfileMarkdown } from "@/lib/profileMarkdown";

/**
 * /llms.txt — plain-markdown profile for AI crawlers & agents (llmstxt.org).
 * Generated from the same data files as the site (src/lib/profileMarkdown.ts),
 * so it never drifts. Links still missing (placeholders) are left out.
 */
export const dynamic = "force-static";

export function GET() {
  return new Response(buildProfileMarkdown(), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
