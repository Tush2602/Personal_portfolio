/** POST /api/admin/messages — { action: "read" | "unread" | "delete", id }. Admin session required. */
import { json, readJsonBody } from "@/lib/http";
import { audit, getSession, tokenFromRequest } from "@/lib/admin/auth";
import { deleteMessage, setRead } from "@/lib/contact/store";

export async function POST(request: Request) {
  const parsed = await readJsonBody(request, 1024);
  if (!parsed.ok) return parsed.response;

  const session = await getSession(tokenFromRequest(request));
  if (!session) return json(401, { ok: false, error: "unauthorized" });

  const { action, id } = parsed.body;
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/.test(id)) return json(400, { ok: false, error: "bad_id" });

  try {
    if (action === "read" || action === "unread") await setRead(id, action === "read");
    else if (action === "delete") {
      await deleteMessage(id);
      await audit("message_deleted", id.slice(0, 8));
    } else return json(400, { ok: false, error: "bad_action" });
  } catch (err) {
    console.error("[admin] action failed:", err instanceof Error ? err.message : "unknown");
    return json(503, { ok: false, error: "unavailable" });
  }
  return json(200, { ok: true });
}
