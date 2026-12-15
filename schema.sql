-- Paste into Supabase: SQL Editor -> New query -> Run
create table if not exists public.scores (
  id bigint generated always as identity primary key,
  device text not null,
  day text not null,
  name text not null check (char_length(name) between 1 and 24),
  pts int not null check (pts between 0 and 700),
  ans jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  unique (device, day)
);
alter table public.scores enable row level security;
create policy "anyone can read scores" on public.scores for select to anon using (true);
create policy "anyone can add one score" on public.scores for insert to anon with check (true);
