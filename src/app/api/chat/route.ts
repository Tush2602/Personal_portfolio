/**
 * POST /api/chat — "Ask about Tushar" assistant (Google Gemini, streamed).
 *
 * Request:  JSON { messages: [{ role: "user" | "assistant", content }] }
 * Response: 200 text/plain stream of the answer, or JSON { ok: false, error }:
 *   400 bad input · 403 cross-site · 413/415 · 429 rate limited · 503 unavailable
 *
 * Privacy: conversations are not stored or logged here. They are sent to Google
 * (free tier: Google may use them to improve its products), which the page
 * tells visitors before they type.
 */

import { after } from "next/server";
import { clientIp, hashIp, json, readJsonBody } from "@/lib/http";
import { recordEvent } from "@/lib/stats";
import { checkLimits, getStore, type LimitRule } from "@/lib/rateLimit";
import { getGeminiConfig, streamAnswer } from "@/lib/chat/gemini";
import { SYSTEM_PROMPT, validateChat } from "@/lib/chat/prompt";

export const maxDuration = 60;

const MAX_BODY_BYTES = 48 * 1024;

const RULES: readonly LimitRule[] = [
  { name: "chat-ip-hour", scope: "visitor", limit: 20, windowSec: 60 * 60 }, // 20 questions / hour / visitor
  { name: "chat-ip-day", scope: "visitor", limit: 60, windowSec: 24 * 60 * 60 }, // 60 / day / visitor
  { name: "chat-global", scope: "global", limit: 800, windowSec: 24 * 60 * 60 }, // stays inside the free API quota
];

export async function POST(request: Request) {
  const parsed = await readJsonBody(request, MAX_BODY_BYTES);
  if (!parsed.ok) return parsed.response;

  const chat = validateChat(parsed.body);
  if (!chat.ok) return json(400, { ok: false, error: chat.error });

  const cfg = getGeminiConfig();
  if (!cfg) return json(503, { ok: false, error: "unavailable" });

  try {
    const limit = await checkLimits(getStore().store, hashIp(clientIp(request)), RULES);
    if (!limit.ok) return json(429, { ok: false, error: "rate_limited" }, { "Retry-After": String(limit.retryAfterSec) });
  } catch (err) {
    console.error("[chat] rate limiter unavailable:", err instanceof Error ? err.message : "unknown");
    return json(503, { ok: false, error: "unavailable" });
  }

  // Pull the first chunk before answering, so "every model is busy" becomes a
  // clean 503 instead of an empty 200 stream.
  const answer = streamAnswer(cfg, SYSTEM_PROMPT, chat.turns);
  let first: IteratorResult<string>;
  try {
    first = await answer.next();
  } catch (err) {
    console.error("[chat] no model available:", err instanceof Error ? err.message : "unknown");
    return json(503, { ok: false, error: "busy" });
  }

  after(() => recordEvent("chat_question"));

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        if (!first.done) controller.enqueue(encoder.encode(first.value));
        for await (const text of answer) controller.enqueue(encoder.encode(text));
      } catch (err) {
        console.error("[chat] stream interrupted:", err instanceof Error ? err.message : "unknown");
        controller.enqueue(encoder.encode("\n\n_(The answer was cut off — please ask again.)_"));
      } finally {
        controller.close();
      }
    },
    async cancel() {
      await answer.return(undefined); // visitor navigated away — stop pulling from Gemini
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
