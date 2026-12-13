"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ArrowUp, RotateCcw } from "lucide-react";
import { contactEmail } from "@/data/site";
import { RichText } from "./RichText";
import styles from "./AskChat.module.scss";

/**
 * "Ask about Tushar" chat. Streams answers from /api/chat (Gemini).
 * The conversation lives only in this component's state — nothing is saved
 * in the browser, and a page reload starts fresh.
 */

interface Msg {
  role: "user" | "assistant";
  content: string;
}

const MAX_INPUT = 1000;
const MAX_SENT_TURNS = 12;
const MAX_SENT_CHARS = 15000;

const ERRORS: Record<string, string> = {
  rate_limited: "You've asked a lot of questions in a short time — please try again a little later.",
  busy: "The AI model is busy right now. Please try again in a minute.",
  unavailable: "The assistant isn't available right now.",
  message_length: `Please keep questions under ${MAX_INPUT} characters.`,
  conversation_too_long: "This conversation got long — start a new one to keep going.",
};

/** Keep the request within the server's limits: recent turns only, starting with a question. */
function trimHistory(history: Msg[]): Msg[] {
  let h = history.slice(-MAX_SENT_TURNS);
  while (h.length > 1 && (h[0].role !== "user" || h.reduce((n, m) => n + m.content.length, 0) > MAX_SENT_CHARS)) {
    h = h.slice(1);
  }
  // Assistant replies longer than the server accepts are shortened, not dropped.
  return h.map((m) => (m.role === "assistant" && m.content.length > 4000 ? { ...m, content: m.content.slice(0, 4000) } : m));
}

export function AskChat({ suggestions, variant = "page" }: { suggestions: string[]; variant?: "page" | "panel" }) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  // Keep the newest text in view while an answer streams in.
  useEffect(() => {
    const el = logRef.current;
    if (el && messages.length) el.scrollTop = el.scrollHeight;
  }, [messages]);

  const ask = async (question: string) => {
    const q = question.trim();
    if (!q || streaming) return;
    if (q.length > MAX_INPUT) {
      setError(ERRORS.message_length);
      return;
    }
    setError(null);
    setInput("");

    const history: Msg[] = [...messages, { role: "user", content: q }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;
    let answer = "";
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: trimHistory(history) }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const out = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(out.error ?? "unavailable");
      }
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += value;
        setMessages([...history, { role: "assistant", content: answer }]);
      }
      if (!answer.trim()) throw new Error("busy");
    } catch (err) {
      if (controller.signal.aborted) return;
      const code = err instanceof Error ? err.message : "unavailable";
      setError(ERRORS[code] ?? ERRORS.unavailable);
      // Drop the empty assistant bubble; keep the question so it can be retried.
      setMessages(answer ? [...history, { role: "assistant", content: answer }] : history.slice(0, -1));
      if (!answer) setInput(q);
    } finally {
      setStreaming(false);
      abortRef.current = null;
      inputRef.current?.focus();
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void ask(input);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void ask(input);
    }
  };

  const reset = () => {
    abortRef.current?.abort();
    setMessages([]);
    setError(null);
    setStreaming(false);
    inputRef.current?.focus();
  };

  return (
    <div className={variant === "panel" ? `${styles.chat} ${styles.panel}` : styles.chat}>
      <div
        ref={logRef}
        className={styles.log}
        role="log"
        aria-live="polite"
        aria-busy={streaming}
        aria-label="Conversation"
        tabIndex={0}
        data-lenis-prevent // let the conversation scroll natively inside Lenis smooth scrolling
      >
        {messages.length === 0 ? (
          <div className={styles.empty}>
            <p className={styles.emptyLead}>Ask about Tushar&apos;s projects, skills and goals — or any machine learning question.</p>
            <ul className={styles.suggestions} aria-label="Suggested questions">
              {suggestions.map((s) => (
                <li key={s}>
                  <button type="button" className={styles.chip} onClick={() => void ask(s)}>
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          messages.map((m, i) => (
            <div key={i} className={m.role === "user" ? styles.user : styles.assistant}>
              <span className={styles.who}>{m.role === "user" ? "You" : "Assistant"}</span>
              <div className={styles.bubble}>
                {m.role === "assistant" ? (
                  m.content ? (
                    <RichText text={m.content} />
                  ) : (
                    <span className={styles.thinking} aria-label="Thinking">
                      <span />
                      <span />
                      <span />
                    </span>
                  )
                ) : (
                  <p>{m.content}</p>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {error && (
        <p className={styles.error} role="alert">
          {error} You can also email <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
        </p>
      )}

      <form className={styles.composer} onSubmit={onSubmit}>
        <label htmlFor="ask-input" className="sr-only">
          Your question
        </label>
        <textarea
          id="ask-input"
          ref={inputRef}
          className={styles.input}
          rows={2}
          maxLength={MAX_INPUT}
          placeholder="e.g. How did CineMate improve catalogue coverage?"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
        />
        <div className={styles.actions}>
          {messages.length > 0 && (
            <button type="button" className={styles.reset} onClick={reset}>
              <RotateCcw size={14} strokeWidth={1.6} aria-hidden="true" />
              New chat
            </button>
          )}
          <button type="submit" className={styles.send} disabled={streaming || !input.trim()} aria-label="Send question">
            <ArrowUp size={18} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
      </form>
    </div>
  );
}
