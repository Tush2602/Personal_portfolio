import { getKv, toRecord } from "@/lib/kv";
import type { ContactMessage } from "./validate";

/**
 * Private inbox for /admin. Each message is kept for RETENTION_DAYS and then
 * expires automatically (Redis TTL) — the contact page tells visitors this.
 */
export const RETENTION_DAYS = 90;
const TTL_SEC = RETENTION_DAYS * 24 * 60 * 60;
const INDEX = "contact:inbox";
const MAX_INDEX = 500;
const ID_RE = /^[0-9a-f-]{36}$/;

export interface StoredMessage extends ContactMessage {
  id: string;
  createdAt: string;
  read: boolean;
  emailed: boolean;
}

const key = (id: string) => `contact:msg:${id}`;

/** Returns false when there is no storage (or it failed) — the caller still emails. */
export async function saveMessage(msg: ContactMessage, id: string): Promise<boolean> {
  const kv = getKv();
  if (!kv) return false;
  try {
    await kv.exec([
      ["HSET", key(id), "name", msg.name, "email", msg.email, "topic", msg.topic, "message", msg.message,
        "createdAt", new Date().toISOString(), "read", "0", "emailed", "0"],
      ["EXPIRE", key(id), TTL_SEC],
      ["LPUSH", INDEX, id],
      ["LTRIM", INDEX, 0, MAX_INDEX - 1],
    ]);
    return true;
  } catch (err) {
    console.error("[contact] store failed:", err instanceof Error ? err.message : "unknown");
    return false;
  }
}

export async function markEmailed(id: string): Promise<void> {
  const kv = getKv();
  if (!kv) return;
  await kv.exec([["HSET", key(id), "emailed", "1"]]).catch(() => undefined);
}

export async function listMessages(limit = 100): Promise<StoredMessage[]> {
  const kv = getKv();
  if (!kv) return [];
  const [ids] = (await kv.exec([["LRANGE", INDEX, 0, limit - 1]])) as [string[] | null];
  const list = (ids ?? []).filter((id) => ID_RE.test(id));
  if (!list.length) return [];
  const rows = await kv.exec(list.map((id) => ["HGETALL", key(id)]));
  const out: StoredMessage[] = [];
  const expired: string[] = [];
  rows.forEach((row, i) => {
    const r = toRecord(row);
    if (!r.createdAt) return void expired.push(list[i]);
    out.push({
      id: list[i],
      name: r.name ?? "",
      email: r.email ?? "",
      topic: (r.topic ?? "General Inquiry") as StoredMessage["topic"],
      message: r.message ?? "",
      createdAt: r.createdAt,
      read: r.read === "1",
      emailed: r.emailed === "1",
    });
  });
  if (expired.length) await kv.exec(expired.map((id) => ["LREM", INDEX, 0, id])).catch(() => undefined);
  return out;
}

export async function setRead(id: string, read: boolean): Promise<void> {
  const kv = getKv();
  if (!kv || !ID_RE.test(id)) return;
  const [exists] = (await kv.exec([["TTL", key(id)]])) as [number];
  if (exists === -2) return; // never recreate an expired/deleted message
  await kv.exec([["HSET", key(id), "read", read ? "1" : "0"]]);
}

export async function deleteMessage(id: string): Promise<void> {
  const kv = getKv();
  if (!kv || !ID_RE.test(id)) return;
  await kv.exec([["DEL", key(id)], ["LREM", INDEX, 0, id]]);
}
