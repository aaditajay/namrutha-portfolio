-- Portfolio CMS Schema for Supabase
-- Run this once in your Supabase Dashboard: SQL Editor -> New Query -> Run

create table if not exists public.portfolio_content (
  id text primary key check (id = 'main'),
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

create index if not exists idx_portfolio_content_updated_by
  on public.portfolio_content (updated_by);

-- Keep updated_at current on every update (SECURITY INVOKER + fixed search_path)
create or replace function public.handle_portfolio_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_portfolio_content_updated_at on public.portfolio_content;
create trigger set_portfolio_content_updated_at
  before update on public.portfolio_content
  for each row
  execute function public.handle_portfolio_updated_at();

-- Explicit Data API grants (paired with RLS below)
grant select on public.portfolio_content to anon, authenticated;
grant insert, update on public.portfolio_content to authenticated;

-- Enable Row Level Security (RLS)
alter table public.portfolio_content enable row level security;

-- Public read access so every visitor sees the published portfolio
drop policy if exists "Public can read portfolio content" on public.portfolio_content;
create policy "Public can read portfolio content"
  on public.portfolio_content
  for select
  to anon, authenticated
  using (true);

-- Write access only for authenticated admin users
-- IMPORTANT: In Supabase Auth -> Sign In / Providers, turn OFF "Allow new users to sign up"
-- and create only your own admin account in Auth -> Users -> Add user.
-- To restrict writes to one specific email as an extra safeguard, replace `true` below with:
--   ((select auth.jwt()) ->> 'email') = 'you@example.com'
drop policy if exists "Authenticated admin can insert portfolio content" on public.portfolio_content;
create policy "Authenticated admin can insert portfolio content"
  on public.portfolio_content
  for insert
  to authenticated
  with check (true);

drop policy if exists "Authenticated admin can update portfolio content" on public.portfolio_content;
create policy "Authenticated admin can update portfolio content"
  on public.portfolio_content
  for update
  to authenticated
  using (true)
  with check (true);

-- Seed canonical document (empty object merges cleanly with app defaults on first load)
insert into public.portfolio_content (id, content)
values ('main', '{}'::jsonb)
on conflict (id) do nothing;
