"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { COLOR } from "@/lib/cards/registry";
import { modeMeta } from "@/lib/cards/modes";
import type { Feed } from "@/lib/cards/schema";
import { EXAMPLE_FEED } from "@/lib/cards/example";
import { exportCardPng, downloadAllPng, downloadPdf, downloadZip } from "@/lib/cards/exports";
import { useToast } from "@/components/shell/ToastProvider";
import { Card, Cover } from "./Card";
import { PasteSheet } from "./PasteSheet";
import { ChatSheet } from "./ChatSheet";

type Mode = "feed" | "deck";

export function CardViewer({ initialData, onBack, onSave, onDelete, saveLabel }: {
  initialData: Feed;
  onBack?: () => void;
  onSave?: (data: Feed) => Promise<void> | void;
  onDelete?: () => Promise<void> | void;
  saveLabel?: string;
}) {
  const [data, setData] = useState<Feed>(initialData);
  const [mode, setMode] = useState<Mode>("feed");
  const [menuOpen, setMenuOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const toast = useToast();

  const stageRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const counterRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  // active card → ambient color + counter (scroll-driven, imperative to avoid
  // re-rendering the whole deck on every scroll tick)
  const updateActive = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const cards = [...stage.querySelectorAll<HTMLElement>(".card")];
    if (!cards.length) return;
    const mid = stage.scrollTop + stage.clientHeight / 2;
    let best = cards[0], bi = 0, bd = 1e9;
    cards.forEach((c, k) => {
      const cc = c.offsetTop + c.offsetHeight / 2, dd = Math.abs(cc - mid);
      if (dd < bd) { bd = dd; best = c; bi = k; }
    });
    const col = best.dataset.color || COLOR.cover;
    document.documentElement.style.setProperty("--ambient", col);
    if (counterRef.current) {
      counterRef.current.textContent =
        String(bi).padStart(2, "0") + " / " + String(cards.length - 1).padStart(2, "0");
    }
  }, []);

  const updateProgress = useCallback(() => {
    const stage = stageRef.current;
    if (!stage || !progressRef.current) return;
    const max = stage.scrollHeight - stage.clientHeight;
    progressRef.current.style.width = (max > 0 ? (stage.scrollTop / max) * 100 : 0) + "%";
  }, []);

  const setBarH = useCallback(() => {
    if (barRef.current) {
      document.documentElement.style.setProperty("--barh", barRef.current.offsetHeight + "px");
    }
  }, []);

  useEffect(() => {
    setBarH();
    const onResize = () => { setBarH(); updateProgress(); updateActive(); };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      document.documentElement.style.removeProperty("--ambient");
      document.documentElement.style.removeProperty("--barh");
    };
  }, [setBarH, updateProgress, updateActive]);

  useEffect(() => {
    if (stageRef.current) stageRef.current.scrollTop = 0;
    updateActive();
    updateProgress();
  }, [data, mode, updateActive, updateProgress]);

  useEffect(() => {
    if (!menuOpen) return;
    const close = () => setMenuOpen(false);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [menuOpen]);

  const handleExportCard = async (el: HTMLElement, i: number) => {
    toast("Rendering image…");
    try { await exportCardPng(el, i, data); }
    catch { toast("Couldn't render that card"); }
  };

  const menuAction = (fn: () => void) => () => { setMenuOpen(false); fn(); };

  const handleZip = async () => {
    toast("Packaging PDF + JSON + MD…");
    try { await downloadZip(data); toast("ZIP downloaded"); }
    catch { toast("ZIP export failed"); }
  };
  const handlePdf = async () => {
    toast("Building PDF…");
    try { await downloadPdf(data); }
    catch { toast("PDF export failed"); }
  };
  const handleAllPng = async () => {
    if (!stageRef.current) return;
    const n = stageRef.current.querySelectorAll(".card").length;
    toast(`Saving ${n} cards…`);
    try { await downloadAllPng(stageRef.current, data); }
    catch { toast("Export failed"); }
  };
  const handleSave = async () => {
    if (!onSave) return;
    try { await onSave(data); }
    catch (e) { toast(e instanceof Error ? e.message : "Couldn't save feed"); }
  };
  const handleDelete = async () => {
    if (!onDelete) return;
    try { await onDelete(); }
    catch (e) { toast(e instanceof Error ? e.message : "Couldn't delete feed"); }
  };

  return (
    <div className="app">
      <header className="bar" ref={barRef}>
        <div className="bar-row">
          <div className="brand">
            {onBack && (
              <button className="icon-btn" aria-label="Back" onClick={onBack} style={{ fontSize: 15 }}>‹</button>
            )}
            <span className="dot" />
            <div style={{ minWidth: 0 }}>
              <div className="topic">{data.topic || "Learning Cards"}</div>
              <div className="sub">
                {data.subtitle || data.cards.length + " cards"}
                {modeMeta(data.mode) && " · " + modeMeta(data.mode)!.label}
              </div>
            </div>
          </div>
          <div className="controls">
            <div className="seg" role="tablist" aria-label="View mode">
              <button className={mode === "feed" ? "active" : ""} role="tab" onClick={() => setMode("feed")}>Feed</button>
              <button className={mode === "deck" ? "active" : ""} role="tab" onClick={() => setMode("deck")}>Deck</button>
            </div>
            <button
              className="icon-btn" aria-label="Menu" aria-haspopup="true"
              onClick={(e) => { e.stopPropagation(); setMenuOpen((v) => !v); }}
            >⋯</button>
          </div>
        </div>
        <div className="progress"><div className="progress-fill" ref={progressRef} /></div>
      </header>

      <main
        className={"stage " + mode}
        ref={stageRef}
        tabIndex={0}
        onScroll={() => { updateProgress(); updateActive(); }}
      >
        <Cover topic={data.topic} subtitle={data.subtitle} total={data.cards.length} mode={data.mode} onExport={handleExportCard} />
        {data.cards.map((c, i) => (
          <Card key={i} card={c} i={i} total={data.cards.length} mode={data.mode} onExport={handleExportCard} />
        ))}
      </main>
      <div className="counter" ref={counterRef}>00 / {String(data.cards.length).padStart(2, "0")}</div>

      {menuOpen && (
        <nav className="menu" onClick={(e) => e.stopPropagation()}>
          <button onClick={menuAction(() => setSheetOpen(true))}><span className="mk">✎</span> Paste / edit JSON</button>
          <button onClick={menuAction(() => { setData(EXAMPLE_FEED); toast("Loaded MCP example"); })}><span className="mk">↺</span> Load MCP example</button>
          <button onClick={menuAction(() => setChatOpen(true))}><span className="mk">✨</span> Generate with AI</button>
          {onSave && (
            <>
              <div className="sep" />
              <button onClick={menuAction(handleSave)}><span className="mk">✓</span> {saveLabel || "Save to library"}</button>
            </>
          )}
          <div className="sep" />
          <button onClick={menuAction(handleZip)}><span className="mk">⤓</span> Download ZIP (PDF + JSON + MD)</button>
          <button onClick={menuAction(handlePdf)}><span className="mk">▦</span> Download PDF</button>
          <button onClick={menuAction(handleAllPng)}><span className="mk">🖼</span> Save every card (PNG)</button>
          {onDelete && (
            <>
              <div className="sep" />
              <button onClick={menuAction(handleDelete)} style={{ color: "#FF7B54" }}><span className="mk">✕</span> Delete from library</button>
            </>
          )}
        </nav>
      )}

      {sheetOpen && (
        <PasteSheet
          initialValue={JSON.stringify(data, null, 2)}
          onRender={(d) => { setData(d); setSheetOpen(false); toast("Feed rendered"); }}
          onClose={() => setSheetOpen(false)}
        />
      )}

      {chatOpen && (
        <ChatSheet
          onRender={(d) => { setData(d); setChatOpen(false); toast("Generated new feed"); }}
          onClose={() => setChatOpen(false)}
        />
      )}
    </div>
  );
}
