"use client";

import { useState } from "react";
import { COLOR, ICON, LABEL, rgba } from "@/lib/cards/registry";
import { modeMeta, modeVars } from "@/lib/cards/modes";
import type { CardData } from "@/lib/cards/schema";
import { useInView } from "./useInView";

export function typeVars(type: string): React.CSSProperties {
  const c = COLOR[type] || COLOR.cover;
  return { "--c": c, "--c-soft": rgba(c, 0.14), "--c-line": rgba(c, 0.32) } as React.CSSProperties;
}

function chartRows(items: { label: string; note?: string }[]) {
  const parsed = items.map((it) => {
    const m = (it.note || "").match(/-?[\d.]+/);
    return { ...it, val: m ? parseFloat(m[0]) : 0 };
  });
  const max = Math.max(1, ...parsed.map((p) => p.val));
  return parsed.map((p) => ({ ...p, pct: Math.max(2, (p.val / max) * 100) }));
}

const SAVE_ICON = (
  <svg viewBox="0 0 24 24"><path d="M12 3v12M7 11l5 5 5-5M5 20h14" /></svg>
);

export function Card({ card, i, total, mode, onExport }: {
  card: CardData;
  i: number;
  total: number;
  mode?: string;
  onExport: (el: HTMLElement, i: number) => void;
}) {
  const type = (card.type || "concept").toLowerCase();
  const { ref, inView } = useInView<HTMLElement>();
  const [revealed, setRevealed] = useState(false);
  const idx = String(i + 1).padStart(2, "0") + " / " + String(total).padStart(2, "0");
  const density = modeMeta(mode)?.density || "default";

  return (
    <article
      ref={ref}
      className={`card type-${type}` + (inView ? " in" : "")}
      data-color={COLOR[type] || COLOR.cover}
      data-density={density}
      style={typeVars(type)}
    >
      <span className="glow" />
      <span className="wm">{String(i + 1).padStart(2, "0")}</span>
      <button
        className="save no-export" title="Save as image" aria-label="Save card as image"
        onClick={(e) => onExport(e.currentTarget.closest(".card") as HTMLElement, i)}
      >
        {SAVE_ICON}
      </button>
      <div className="eyebrow">
        <span className="pill">
          <span className="ic">
            <svg viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: ICON[type] || ICON.concept }} />
          </span>
          <span className="tlabel">{LABEL[type] || type}</span>
        </span>
        <span className="idx">{idx}</span>
      </div>
      <h3 className="ctitle">{card.title}</h3>
      {card.body && <p className="cbody">{card.body}</p>}
      {card.code && <pre className="code"><code>{card.code}</code></pre>}
      {type === "links" && Array.isArray(card.items) && (
        <ul className="links">
          {card.items.map((it, k) => (
            <li key={k}>
              <span className="mk" />
              <span className="ltext">
                {it.url
                  ? <a className="llabel" href={it.url} target="_blank" rel="noopener">{it.label}</a>
                  : <span className="llabel">{it.label}</span>}
                {it.note && <div className="lnote">{it.note}</div>}
              </span>
            </li>
          ))}
        </ul>
      )}
      {type === "diagram" && Array.isArray(card.items) && card.lang === "chart" && (
        <ul className="diagram-chart">
          {chartRows(card.items).map((it, k) => (
            <li key={k}>
              <div className="dc-row">
                <span className="dc-label">{it.label}</span>
                <span className="dc-value">{it.note}</span>
              </div>
              <div className="dc-track">
                <div className="dc-fill" style={{ width: `${it.pct}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
      {type === "diagram" && Array.isArray(card.items) && card.lang !== "chart" && (
        <ul className="diagram-flow">
          {card.items.map((it, k) => (
            <li key={k}>
              <span className="mk" />
              <span className="ftext">
                <span className="flabel">{it.label}</span>
                {it.note && <div className="fnote">{it.note}</div>}
              </span>
            </li>
          ))}
        </ul>
      )}
      {type === "quiz" && card.answer && (
        revealed
          ? <div className="answer">{card.answer}</div>
          : <button className="reveal no-export" onClick={() => setRevealed(true)}>Reveal answer</button>
      )}
    </article>
  );
}

export function Cover({ topic, subtitle, total, mode, onExport }: {
  topic?: string;
  subtitle?: string;
  total: number;
  mode?: string;
  onExport: (el: HTMLElement, i: number) => void;
}) {
  const { ref, inView } = useInView<HTMLElement>();
  const meta = modeMeta(mode);
  return (
    <article
      ref={ref}
      className={"card cover" + (inView ? " in" : "")}
      data-color={COLOR.cover}
      data-density={meta?.density || "default"}
      style={typeVars("cover")}
    >
      <button
        className="save no-export" title="Save as image" aria-label="Save cover"
        onClick={(e) => onExport(e.currentTarget.closest(".card") as HTMLElement, -1)}
      >
        {SAVE_ICON}
      </button>
      <div className="kicker">Learning feed</div>
      <h1 className="cover-topic">{topic || "Untitled"}</h1>
      {subtitle && <p className="cover-sub">{subtitle}</p>}
      <div className="cover-meta">
        <span className="pip" />{total} cards · scroll or swipe to learn
        {meta && (
          <span className="mode-badge" style={modeVars(meta)}>
            <svg viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: meta.icon }} />
            {meta.label}
          </span>
        )}
      </div>
    </article>
  );
}
