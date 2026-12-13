import { Fragment, type ReactNode } from "react";

/**
 * Tiny, safe formatter for chatbot answers. Builds React elements — never
 * HTML strings — so model output can't inject markup or scripts.
 *
 * Supports: paragraphs, "- " / "* " / "1. " lists, **bold**, `code`,
 * _italic_, [label](https://…) and bare https:// URLs. Only http(s) links
 * are rendered as links; anything else stays plain text.
 */

const INLINE = /(\*\*[^*\n]+\*\*|`[^`\n]+`|\[[^\]\n]+\]\((?:https?:\/\/)[^\s)]+\)|https?:\/\/[^\s)<>"]+|(?<![\w*])_[^_\n]+_(?![\w*]))/g;

function safeHref(url: string): string | null {
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer nofollow">
      {children}
    </a>
  );
}

function inline(text: string, keyPrefix: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const m of text.matchAll(INLINE)) {
    const tok = m[0];
    const start = m.index ?? 0;
    if (start > last) out.push(text.slice(last, start));
    const key = `${keyPrefix}-${i++}`;
    if (tok.startsWith("**")) out.push(<strong key={key}>{tok.slice(2, -2)}</strong>);
    else if (tok.startsWith("`")) out.push(<code key={key}>{tok.slice(1, -1)}</code>);
    else if (tok.startsWith("_")) out.push(<em key={key}>{tok.slice(1, -1)}</em>);
    else if (tok.startsWith("[")) {
      const label = tok.slice(1, tok.indexOf("]("));
      const href = safeHref(tok.slice(tok.indexOf("](") + 2, -1));
      out.push(href ? <ExternalLink key={key} href={href}>{label}</ExternalLink> : label);
    } else {
      // Bare URL — keep trailing punctuation outside the link.
      const trimmed = tok.replace(/[.,;:!?]+$/, "");
      const href = safeHref(trimmed);
      out.push(href ? <ExternalLink key={key} href={href}>{trimmed}</ExternalLink> : trimmed);
      if (trimmed.length < tok.length) out.push(tok.slice(trimmed.length));
    }
    last = start + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function RichText({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  let para: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;

  const flushPara = () => {
    if (para.length) blocks.push(<p key={`p${blocks.length}`}>{inline(para.join(" "), `p${blocks.length}`)}</p>);
    para = [];
  };
  const flushList = () => {
    if (!list) return;
    const k = `l${blocks.length}`;
    const items = list.items.map((it, j) => <li key={`${k}-${j}`}>{inline(it, `${k}-${j}`)}</li>);
    blocks.push(list.ordered ? <ol key={k}>{items}</ol> : <ul key={k}>{items}</ul>);
    list = null;
  };

  for (const raw of lines) {
    const line = raw.trim();
    const bullet = /^[-*•]\s+(.*)$/.exec(line);
    const numbered = /^\d+[.)]\s+(.*)$/.exec(line);
    if (!line) {
      flushPara();
      flushList();
    } else if (bullet || numbered) {
      flushPara();
      const ordered = Boolean(numbered);
      if (list && list.ordered !== ordered) flushList();
      list ??= { ordered, items: [] };
      list.items.push((bullet ?? numbered)![1]);
    } else {
      flushList();
      // Headings aren't wanted in a chat bubble — render them as bold text.
      const heading = /^#{1,6}\s+(.*)$/.exec(line);
      para.push(heading ? `**${heading[1]}**` : line);
    }
  }
  flushPara();
  flushList();
  return <Fragment>{blocks}</Fragment>;
}
