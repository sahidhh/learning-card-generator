"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BottomNav } from "@/components/shell/BottomNav";
import { CardViewer } from "@/components/cards/CardViewer";
import { PasteSheet } from "@/components/cards/PasteSheet";
import { ChatSheet } from "@/components/cards/ChatSheet";
import { useToast } from "@/components/shell/ToastProvider";
import { EXAMPLE_FEED } from "@/lib/cards/example";
import { listFeeds, saveFeed, type SavedFeed } from "@/lib/cards/feeds";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import type { Feed } from "@/lib/cards/schema";

export default function CardsPage() {
  const router = useRouter();
  const toast = useToast();
  const [feeds, setFeeds] = useState<SavedFeed[] | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [viewing, setViewing] = useState<Feed | null>(null);
  const configured = isSupabaseConfigured();

  useEffect(() => {
    if (!configured) { setFeeds([]); return; }
    listFeeds().then(setFeeds).catch((e) => { setFeeds([]); setListError(e.message); });
  }, [configured]);

  if (viewing) {
    return (
      <CardViewer
        initialData={viewing}
        onBack={() => setViewing(null)}
        onSave={configured ? async (d) => {
          const id = await saveFeed(d);
          toast("Saved to library");
          router.push(`/cards/${id}`);
        } : undefined}
      />
    );
  }

  return (
    <div className="app">
      <main className="page">
        <h1 className="page-title">Learning Cards</h1>
        <p className="page-sub">paste a JSON feed from the learning-cards skill, or revisit a saved one</p>

        <div className="sheet-actions" style={{ marginTop: 0 }}>
          <button className="btn primary" onClick={() => setSheetOpen(true)}>Paste JSON</button>
          <button className="btn ghost" onClick={() => setChatOpen(true)}>Generate with AI</button>
          <button className="btn ghost" onClick={() => setViewing(EXAMPLE_FEED)}>Load example</button>
        </div>

        {configured ? (
          feeds === null ? (
            <div className="empty">Loading saved feeds…</div>
          ) : listError ? (
            <div className="empty">Couldn&apos;t load saved feeds: {listError}</div>
          ) : feeds.length === 0 ? (
            <div className="empty">No saved feeds yet. Render one, then choose &ldquo;Save to library&rdquo; from the ⋯ menu.</div>
          ) : (
            <div className="flist">
              {feeds.map((f) => (
                <a key={f.id} className="fitem" href={`/cards/${f.id}`}>
                  <span className="fdot" />
                  <span className="fmeta">
                    <span className="ftopic" style={{ display: "block" }}>{f.topic || "Untitled"}</span>
                    {f.subtitle && <span className="fsub" style={{ display: "block" }}>{f.subtitle}</span>}
                  </span>
                  <span className="fcount">{f.data?.cards?.length ?? 0} CARDS</span>
                </a>
              ))}
            </div>
          )
        ) : (
          <div className="empty">
            Persistence is off — Supabase isn&apos;t configured yet, so feeds can&apos;t be saved.
            You can still paste and export feeds.
          </div>
        )}
      </main>
      <BottomNav />

      {sheetOpen && (
        <PasteSheet
          initialValue=""
          onRender={(d) => { setSheetOpen(false); setViewing(d); }}
          onClose={() => setSheetOpen(false)}
        />
      )}

      {chatOpen && (
        <ChatSheet
          onRender={(d) => { setChatOpen(false); setViewing(d); }}
          onClose={() => setChatOpen(false)}
        />
      )}
    </div>
  );
}
