"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CardViewer } from "@/components/cards/CardViewer";
import { useToast } from "@/components/shell/ToastProvider";
import { getFeed, saveFeed, deleteFeed } from "@/lib/cards/feeds";
import type { Feed } from "@/lib/cards/schema";

export default function SavedFeedPage() {
  const { feedId } = useParams<{ feedId: string }>();
  const router = useRouter();
  const toast = useToast();
  const [feed, setFeed] = useState<Feed | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getFeed(feedId).then((f) => setFeed(f.data)).catch((e) => setError(e.message));
  }, [feedId]);

  if (error) {
    return (
      <div className="app">
        <div className="login-wrap">
          <h1 className="page-title">Not found</h1>
          <p className="page-sub">{error}</p>
          <a className="btn primary" href="/cards">Back to Learning Cards</a>
        </div>
      </div>
    );
  }
  if (!feed) {
    return (
      <div className="app">
        <div className="login-wrap"><p className="page-sub">Loading feed…</p></div>
      </div>
    );
  }

  return (
    <CardViewer
      initialData={feed}
      onBack={() => router.push("/cards")}
      saveLabel="Save changes"
      onSave={async (d) => {
        await saveFeed(d, feedId);
        toast("Changes saved");
      }}
      onDelete={async () => {
        await deleteFeed(feedId);
        toast("Feed deleted");
        router.push("/cards");
      }}
    />
  );
}
