"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { StoredMessage } from "@/lib/contact/store";
import styles from "@/app/admin/page.module.scss";

/** Message list with read/unread/delete. Each action is checked server-side against the session. */
export function AdminInbox({ messages }: { messages: StoredMessage[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const act = async (id: string, action: "read" | "unread" | "delete") => {
    if (action === "delete" && !window.confirm("Delete this message permanently?")) return;
    setBusy(id);
    setError(null);
    try {
      const res = await fetch("/api/admin/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      if (res.status === 401) return router.refresh(); // session expired → sign-in screen
      if (!res.ok) throw new Error();
      router.refresh();
    } catch {
      setError("That didn't work — please try again.");
    } finally {
      setBusy(null);
    }
  };

  if (!messages.length) return <p className={styles.muted}>No messages yet.</p>;

  return (
    <>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <ul className={styles.inbox}>
        {messages.map((m) => (
          <li key={m.id} className={m.read ? styles.msg : `${styles.msg} ${styles.unread}`}>
            <div className={styles.msgHead}>
              <span className={styles.msgFrom}>
                {!m.read && <span className={styles.dot} aria-label="Unread" />}
                {m.name} · <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.topic}`)}`}>{m.email}</a>
              </span>
              <span className={styles.meta}>
                {m.topic} · {new Date(m.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                {!m.emailed && " · email not delivered"}
              </span>
            </div>
            <p className={styles.msgBody}>{m.message}</p>
            <div className={styles.msgActions}>
              <button type="button" disabled={busy === m.id} onClick={() => act(m.id, m.read ? "unread" : "read")}>
                Mark {m.read ? "unread" : "read"}
              </button>
              <button type="button" disabled={busy === m.id} onClick={() => act(m.id, "delete")}>
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
