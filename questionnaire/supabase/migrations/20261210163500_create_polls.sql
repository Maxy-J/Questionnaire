create table if not exists public.polls (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  created_at timestamptz not null default now(),
  poll_date date
);

alter table public.polls enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert, delete on table public.polls to anon, authenticated;

drop policy if exists "Polls are publicly readable" on public.polls;
create policy "Polls are publicly readable"
  on public.polls
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Polls are publicly insertable" on public.polls;
create policy "Polls are publicly insertable"
  on public.polls
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Polls are publicly deletable" on public.polls;
create policy "Polls are publicly deletable"
  on public.polls
  for delete
  to anon, authenticated
  using (true);
