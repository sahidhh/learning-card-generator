"use client";

import { useEffect, useRef, useState } from "react";
import { parseFeed } from "@/lib/cards/parse";
import { EXAMPLE_FEED } from "@/lib/cards/example";
import type { Feed } from "@/lib/cards/schema";

export function PasteSheet({ initialValue, onRender, onClose }: {
  initialValue: string;
  onRender: (feed: Feed) => void;
  onClose: () => void;
}) {
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState<string | null>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { taRef.current?.focus(); }, []);

  const render = () => {
    try {
      onRender(parseFeed(value));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="sheet-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label="Paste card JSON">
        <h2>Paste your card feed</h2>
        <p className="hint">Drop the JSON from the learning-cards skill here. Code fences are fine — they get stripped automatically.</p>
        <textarea
          ref={taRef} className="ta" spellCheck={false}
          placeholder='{ "topic": "...", "cards": [ ... ] }'
          value={value}
          onChange={(e) => { setValue(e.target.value); setError(null); }}
        />
        {error && <div className="err">{error}</div>}
        <div className="sheet-actions">
          <button className="btn ghost" onClick={() => { setValue(JSON.stringify(EXAMPLE_FEED, null, 2)); setError(null); }}>
            Load MCP example
          </button>
          <button className="btn primary" onClick={render}>Render feed</button>
        </div>
        <button className="btn ghost close" onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
}
