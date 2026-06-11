"use client";

import { useEffect, useRef, useState } from "react";
import { parseFeed } from "@/lib/cards/parse";
import type { Feed } from "@/lib/cards/schema";

export function ChatSheet({ onRender, onClose }: {
  onRender: (feed: Feed) => void;
  onClose: () => void;
}) {
  const [topic, setTopic] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const generate = async () => {
    if (!topic.trim() || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/generate-cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: topic.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Generation failed.");
      onRender(parseFeed(data.text));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sheet-overlay" onClick={(e) => { if (e.target === e.currentTarget && !loading) onClose(); }}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label="Generate cards with AI">
        <h2>Generate with AI</h2>
        <p className="hint">Type a topic and an LLM (via OpenRouter) will write a card feed for you.</p>
        <input
          ref={inputRef} className="input" type="text" placeholder="e.g. Recursion, Photosynthesis, Docker basics"
          value={topic} disabled={loading}
          onChange={(e) => { setTopic(e.target.value); setError(null); }}
          onKeyDown={(e) => { if (e.key === "Enter") generate(); }}
        />
        {error && <div className="err">{error}</div>}
        <div className="sheet-actions">
          <button className="btn primary" onClick={generate} disabled={loading || !topic.trim()}>
            {loading ? "Generating…" : "Generate"}
          </button>
        </div>
        <button className="btn ghost close" onClick={onClose} disabled={loading}>Cancel</button>
      </div>
    </div>
  );
}
