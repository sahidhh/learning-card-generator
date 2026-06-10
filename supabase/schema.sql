-- Run this in the Supabase SQL editor (Dashboard → SQL Editor → New query).
-- Creates the feeds table used by the Learning Cards app, locked down with RLS.

create table if not exists public.feeds (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  topic text,
  subtitle text,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.feeds enable row level security;

create policy "Users manage their own feeds"
  on public.feeds for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create index if not exists feeds_user_updated_idx
  on public.feeds (user_id, updated_at desc);
