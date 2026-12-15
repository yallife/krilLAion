-- Already applied to the krilLAion Supabase project (Dec 15 2026). Kept for reference.
create table if not exists public.scores (
  id bigint generated always as identity primary key,
  device text not null check (char_length(device) between 8 and 64),
  day text not null check (day ~ '^\d{4}-\d{2}-\d{2}$'),
  name text not null check (char_length(name) between 1 and 24),
  pts int not null check (pts between 0 and 700),
  ans jsonb not null default '[]'::jsonb check (jsonb_typeof(ans) = 'array' and jsonb_array_length(ans) <= 7),
  created_at timestamptz not null default now(),
  unique (device, day)
);
create index if not exists scores_day_idx on public.scores (day);
alter table public.scores enable row level security;
create policy "anyone can read scores" on public.scores for select to anon using (true);
create policy "anyone can add one score" on public.scores for insert to anon with check (true);
grant select, insert on public.scores to anon;
