import { createClient } from "@/lib/supabase/client";
import type { Feed } from "./schema";

export type SavedFeed = {
  id: string;
  topic: string | null;
  subtitle: string | null;
  data: Feed;
  created_at: string;
  updated_at: string;
};

export async function listFeeds(): Promise<SavedFeed[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("feeds")
    .select("id,topic,subtitle,data,created_at,updated_at")
    .order("updated_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as SavedFeed[];
}

export async function getFeed(id: string): Promise<SavedFeed> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("feeds")
    .select("id,topic,subtitle,data,created_at,updated_at")
    .eq("id", id)
    .single();
  if (error) throw new Error(error.message);
  return data as SavedFeed;
}

export async function saveFeed(feed: Feed, id?: string): Promise<string> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in to save feeds");
  const row = {
    user_id: user.id,
    topic: feed.topic ?? null,
    subtitle: feed.subtitle ?? null,
    data: feed,
    updated_at: new Date().toISOString(),
  };
  if (id) {
    const { error } = await supabase.from("feeds").update(row).eq("id", id);
    if (error) throw new Error(error.message);
    return id;
  }
  const { data, error } = await supabase.from("feeds").insert(row).select("id").single();
  if (error) throw new Error(error.message);
  return data.id as string;
}

export async function deleteFeed(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("feeds").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
