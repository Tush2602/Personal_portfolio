/**
 * Google Gemini (AI Studio) streaming client — plain fetch, no SDK.
 *
 * Env (server-only):
 *   GEMINI_API_KEY        required
 *   GEMINI_MODELS         comma-separated fallback chain, tried in order
 *                         (default: fast Flash-Lite first, then Flash)
 *   GEMINI_THINKING_LEVEL "low" (default) | "high" | "off"
 *
 * A model is skipped — before any text reaches the visitor — when it answers
 * 429 (quota), 5xx (overloaded) or doesn't start streaming in time. Once text
 * has started flowing we never switch models mid-answer.
 */

const API = "https://generativelanguage.googleapis.com/v1beta/models";
const DEFAULT_MODELS = ["gemini-flash-lite-latest", "gemini-flash-latest"];
const FIRST_CHUNK_TIMEOUT_MS = 15_000;
const TOTAL_TIMEOUT_MS = 60_000;

export interface ChatTurn {
  role: "user" | "model";
  text: string;
}

export interface GeminiConfig {
  apiKey: string;
  models: string[];
  thinkingLevel: "low" | "high" | "off";
}

export function getGeminiConfig(): GeminiConfig | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  const models = (process.env.GEMINI_MODELS ?? "")
    .split(",")
    .map((m) => m.trim())
    .filter((m) => /^[a-z0-9.-]+$/i.test(m)); // model names only — never a path or URL
  const level = process.env.GEMINI_THINKING_LEVEL;
  return {
    apiKey,
    models: models.length ? models : DEFAULT_MODELS,
    thinkingLevel: level === "high" || level === "off" ? level : "low",
  };
}

class RetryableError extends Error {}

/** One SSE stream from one model. Throws RetryableError if this model should be skipped. */
async function* streamModel(
  cfg: GeminiConfig,
  model: string,
  system: string,
  turns: ChatTurn[],
  withThinking: boolean,
): AsyncGenerator<string> {
  const generationConfig: Record<string, unknown> = { maxOutputTokens: 1500 };
  if (withThinking && cfg.thinkingLevel !== "off") generationConfig.thinkingConfig = { thinkingLevel: cfg.thinkingLevel };

  const controller = new AbortController();
  const firstChunkTimer = setTimeout(() => controller.abort(new RetryableError("first_chunk_timeout")), FIRST_CHUNK_TIMEOUT_MS);
  const totalTimer = setTimeout(() => controller.abort(new Error("total_timeout")), TOTAL_TIMEOUT_MS);

  try {
    let res: Response;
    try {
      res = await fetch(`${API}/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": cfg.apiKey },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: turns.map((t) => ({ role: t.role, parts: [{ text: t.text }] })),
          generationConfig,
        }),
        cache: "no-store",
        signal: controller.signal,
      });
    } catch (err) {
      throw controller.signal.reason instanceof RetryableError ? controller.signal.reason : new RetryableError(String(err));
    }

    if (!res.ok || !res.body) {
      const detail = await res.text().catch(() => "");
      if (res.status === 400 && withThinking && /thinking/i.test(detail)) throw new ThinkingUnsupported();
      if (res.status === 429 || res.status >= 500 || res.status === 404) throw new RetryableError(`http_${res.status}`);
      throw new Error(`gemini_http_${res.status}`);
    }

    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffer = "";
    let started = false;
    for (;;) {
      let chunk: ReadableStreamReadResult<string>;
      try {
        chunk = await reader.read();
      } catch (err) {
        if (!started && controller.signal.reason instanceof RetryableError) throw controller.signal.reason;
        throw err;
      }
      if (chunk.done) break;
      buffer += chunk.value;
      let nl: number;
      while ((nl = buffer.indexOf("\n")) >= 0) {
        const line = buffer.slice(0, nl).trim();
        buffer = buffer.slice(nl + 1);
        if (!line.startsWith("data:")) continue;
        const text = extractText(line.slice(5).trim());
        if (text) {
          if (!started) {
            started = true;
            clearTimeout(firstChunkTimer);
          }
          yield text;
        }
      }
    }
    if (!started) throw new RetryableError("empty_response");
  } finally {
    clearTimeout(firstChunkTimer);
    clearTimeout(totalTimer);
  }
}

class ThinkingUnsupported extends Error {}

interface SsePayload {
  candidates?: Array<{ content?: { parts?: Array<{ text?: string; thought?: boolean }> }; finishReason?: string }>;
  promptFeedback?: { blockReason?: string };
}

function extractText(data: string): string {
  try {
    const j = JSON.parse(data) as SsePayload;
    if (j.promptFeedback?.blockReason) return "";
    const parts = j.candidates?.[0]?.content?.parts ?? [];
    return parts
      .filter((p) => !p.thought)
      .map((p) => p.text ?? "")
      .join("");
  } catch {
    return "";
  }
}

/**
 * Stream an answer, walking the model chain until one starts producing text.
 * Throws "all_models_unavailable" if none could.
 */
export async function* streamAnswer(cfg: GeminiConfig, system: string, turns: ChatTurn[]): AsyncGenerator<string> {
  for (const model of cfg.models) {
    for (const withThinking of [true, false]) {
      let produced = false;
      try {
        for await (const text of streamModel(cfg, model, system, turns, withThinking)) {
          produced = true;
          yield text;
        }
        return;
      } catch (err) {
        if (produced) throw err; // never restart an answer the visitor is already reading
        if (err instanceof ThinkingUnsupported) continue; // same model, without thinkingConfig
        if (err instanceof RetryableError) {
          console.warn(`[chat] model ${model} skipped: ${err.message}`);
          break; // next model
        }
        throw err;
      }
    }
  }
  throw new Error("all_models_unavailable");
}
