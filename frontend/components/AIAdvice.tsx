"use client";
import { useState } from "react";
import { Sparkles } from "lucide-react";
import { api, message } from "@/lib/api";
import type { PlanRequest } from "@/types/weather";
export default function AIAdvice({ request }: { request: PlanRequest }) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function ask(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setAnswer("");
    try {
      const result = await api<{ answer: string }>("/api/ai", {
        method: "POST",
        body: JSON.stringify({
          ...request,
          ...(question.trim() ? { question } : {}),
        }),
      });
      setAnswer(result.answer);
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="card ai-card">
      <div className="section-heading">
        <div>
          <h2>
            <Sparkles size={20} /> A little weather wisdom
          </h2>
          <p className="muted">
            Optional Gemini insights grounded in this location and date range.
          </p>
        </div>
        <span className="badge">AI ASSISTANT</span>
      </div>
      <form onSubmit={ask}>
        <label htmlFor="question">
          Ask about clothing, activities or travel
        </label>
        <div className="inline-form">
          <input
            id="question"
            maxLength={1000}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="What should I pack for this trip?"
          />
          <button disabled={busy}>
            {busy
              ? "Thinking…"
              : question.trim()
                ? "Ask about weather"
                : "Get recommendations"}
          </button>
        </div>
      </form>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {answer && (
        <div className="ai-answer" role="status">
          {answer}
        </div>
      )}
      <small className="muted">
        Weather is re-fetched before answering. AI suggestions may be imperfect;
        check official advisories for safety-critical decisions.
      </small>
    </section>
  );
}
