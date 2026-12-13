import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { projects } from "@/data/projects";
import { getAdminConfig, getSession, missingAdminSetup, readAudit, sessionCookieName } from "@/lib/admin/auth";
import { listMessages, RETENTION_DAYS } from "@/lib/contact/store";
import { readStats } from "@/lib/stats";
import { AdminInbox } from "@/components/admin/AdminInbox";
import styles from "./page.module.scss";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

const ERRORS: Record<string, string> = {
  denied: "That GitHub account isn't allowed here.",
  state: "The sign-in link expired or was tampered with. Please try again.",
  failed: "Sign-in with GitHub failed. Please try again.",
  rate: "Too many sign-in attempts. Please wait a while.",
};

const LABELS: Record<string, string> = {
  case_study_view: "Case-study views (unique / day)",
  resume_download: "Résumé downloads (unique / day)",
  contact_message: "Contact messages",
  chat_question: "AI assistant questions",
};

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const cfg = getAdminConfig();

  if (!cfg) {
    return (
      <Shell>
        <h1 className={styles.title}>Admin isn&apos;t set up yet</h1>
        <p className={styles.muted}>Add these environment variables, then restart / redeploy:</p>
        <ul className={styles.list}>
          {missingAdminSetup().map((k) => (
            <li key={k}>
              <code>{k}</code>
            </li>
          ))}
        </ul>
      </Shell>
    );
  }

  const secure = (await headers()).get("x-forwarded-proto") === "https";
  const token = (await cookies()).get(sessionCookieName(secure))?.value;
  const session = await getSession(token);

  if (!session) {
    return (
      <Shell>
        <h1 className={styles.title}>Admin</h1>
        <p className={styles.muted}>Private area for the site owner.</p>
        {error && ERRORS[error] && (
          <p className={styles.error} role="alert">
            {ERRORS[error]}
          </p>
        )}
        {/* Plain <a>: a route handler must not be prefetched. */}
        <a href="/api/admin/login" className={styles.button}>
          Sign in with GitHub
        </a>
      </Shell>
    );
  }

  const [stats, messages, auditLog] = await Promise.all([readStats(14), listMessages(100), readAudit(20)]);
  const totals = stats?.totals ?? {};
  const sum = (prefix: string) =>
    Object.entries(totals)
      .filter(([k]) => k === prefix || k.startsWith(`${prefix}:`))
      .reduce((n, [, v]) => n + v, 0);
  const unread = messages.filter((m) => !m.read).length;

  return (
    <Shell>
      <div className={styles.topbar}>
        <h1 className={styles.title}>Admin</h1>
        <form action="/api/admin/logout" method="post">
          <span className={styles.meta}>Signed in as {session.login} · </span>
          <button type="submit" className={styles.linkButton}>
            Sign out
          </button>
        </form>
      </div>
      {stats && !stats.durable && (
        <p className={styles.warn}>
          Development storage (in memory) — data resets when the server restarts. Add the Upstash keys for real storage.
        </p>
      )}

      <section className={styles.section}>
        <h2 className={styles.h2}>Totals</h2>
        <dl className={styles.stats}>
          {Object.keys(LABELS).map((k) => (
            <div key={k}>
              <dt>{LABELS[k]}</dt>
              <dd>{sum(k)}</dd>
            </div>
          ))}
        </dl>
        <table className={styles.table}>
          <caption className={styles.meta}>Case-study views by project</caption>
          <thead>
            <tr>
              <th scope="col">Project</th>
              <th scope="col">Views</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p) => (
              <tr key={p.slug}>
                <td>{p.shortTitle}</td>
                <td>{totals[`case_study_view:${p.slug}`] ?? 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <table className={styles.table}>
          <caption className={styles.meta}>Last 14 days</caption>
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Views</th>
              <th scope="col">Résumé</th>
              <th scope="col">Messages</th>
              <th scope="col">AI questions</th>
            </tr>
          </thead>
          <tbody>
            {(stats?.days ?? []).map((d) => {
              const views = Object.entries(d.counts)
                .filter(([k]) => k.startsWith("case_study_view:"))
                .reduce((n, [, v]) => n + v, 0);
              return (
                <tr key={d.date}>
                  <td>{d.date}</td>
                  <td>{views}</td>
                  <td>{d.counts.resume_download ?? 0}</td>
                  <td>{d.counts.contact_message ?? 0}</td>
                  <td>{d.counts.chat_question ?? 0}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section className={styles.section}>
        <h2 className={styles.h2}>
          Messages {unread > 0 && <span className={styles.badge}>{unread} unread</span>}
        </h2>
        <p className={styles.meta}>Kept for {RETENTION_DAYS} days, then deleted automatically.</p>
        <AdminInbox messages={messages} />
      </section>

      <section className={styles.section}>
        <h2 className={styles.h2}>Security log</h2>
        <ul className={styles.audit}>
          {auditLog.map((a, i) => (
            <li key={i}>
              <span className={styles.meta}>{new Date(a.at).toLocaleString("en-IN")}</span> {a.event}
              {a.detail && <span className={styles.meta}> — {a.detail}</span>}
            </li>
          ))}
        </ul>
      </section>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <div className={styles.page}>{children}</div>;
}
