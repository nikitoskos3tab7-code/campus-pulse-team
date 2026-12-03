-- CAMPUS PULSE: безопасная схема MVP для Supabase/PostgreSQL
create extension if not exists pgcrypto;

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 5 and 80),
  description text not null check (char_length(description) between 15 and 600),
  category text not null check (category in ('culture','sport','hobby','volunteer','science','games')),
  starts_at timestamptz not null,
  location text not null check (char_length(location) between 3 and 120),
  cover_style text not null default 'lavender' check (cover_style in ('lavender','mint','coral','sunny','violet','night')),
  created_at timestamptz not null default now()
);

create table if not exists public.event_members (
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (event_id, user_id)
);

create index if not exists events_starts_at_idx on public.events(starts_at);
create index if not exists events_category_idx on public.events(category);
create index if not exists events_creator_idx on public.events(creator_id);
create index if not exists event_members_user_idx on public.event_members(user_id);

alter table public.events enable row level security;
alter table public.event_members enable row level security;

grant usage on schema public to anon, authenticated;
revoke all on public.events from anon, authenticated;
revoke all on public.event_members from anon, authenticated;
grant select on public.events to anon, authenticated;
grant insert, update, delete on public.events to authenticated;
grant select, insert, delete on public.event_members to authenticated;

-- Любой гость видит афишу. Изменять события может только их автор.
drop policy if exists "events are public to read" on public.events;
create policy "events are public to read" on public.events for select using (true);
drop policy if exists "creator inserts own event" on public.events;
create policy "creator inserts own event" on public.events for insert to authenticated with check (creator_id = (select auth.uid()) and starts_at > now());
drop policy if exists "creator updates own event" on public.events;
create policy "creator updates own event" on public.events for update to authenticated using (creator_id = (select auth.uid())) with check (creator_id = (select auth.uid()) and starts_at > now());
drop policy if exists "creator deletes own event" on public.events;
create policy "creator deletes own event" on public.events for delete to authenticated using (creator_id = (select auth.uid()));

-- Участник читает и удаляет только собственные записи. Уникальность пары
-- (event_id,user_id) в PRIMARY KEY запрещает повторную запись на уровне БД.
drop policy if exists "members read own registrations" on public.event_members;
create policy "members read own registrations" on public.event_members for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "members join as self" on public.event_members;
create policy "members join as self" on public.event_members for insert to authenticated with check (
  user_id = (select auth.uid()) and exists (
    select 1 from public.events e where e.id = event_id and e.starts_at > now()
  )
);
drop policy if exists "members cancel own registration" on public.event_members;
create policy "members cancel own registration" on public.event_members for delete to authenticated using (user_id = (select auth.uid()));
