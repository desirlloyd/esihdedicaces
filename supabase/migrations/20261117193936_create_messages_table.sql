-- Migration: Create public.messages table for Kaye Dedikas Sen Valentin ESIH
-- Includes strict constraints, indexes, RLS policies, and Realtime publication.

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null default auth.uid(),
  text text not null check (char_length(btrim(text)) between 1 and 500),
  name text not null default 'Anonim' check (char_length(name) <= 35),
  recipient text not null default 'Yon moun espesyal' check (char_length(recipient) <= 60),
  category text not null default 'Kout Foud' check (
    category in (
      'Kout Foud',
      'Bon Zanmi',
      'Sekrè Dous',
      'Pou Tèt Mwen',
      'Konpliman & Mèsi'
    )
  ),
  is_anonymous boolean not null default true,
  real_name text not null default 'Etidyan ESIH',
  real_email text not null default 'pa presize',
  created_at timestamptz not null default now()
);

-- Indexes for admin dashboard sorting, category filtering, and user_id FK lookups
create index if not exists messages_created_at_idx on public.messages (created_at desc);
create index if not exists messages_category_idx on public.messages (category);
create index if not exists messages_user_id_idx on public.messages (user_id);

-- Explicit Data API privileges (new tables are not auto-exposed)
revoke all on table public.messages from anon, authenticated;
grant insert, select, update, delete on table public.messages to authenticated;

-- Enable Row Level Security
alter table public.messages enable row level security;

-- Authenticated users (signed in via Google) can submit dedications under their own user_id
create policy "Authenticated users can insert own dedications"
  on public.messages
  for insert
  to authenticated
  with check (
    (select auth.uid()) is not null
    and user_id = (select auth.uid())
  );

-- Only admins (app_metadata.role = 'admin') can read all dedications including real_name/real_email
create policy "Admins can view all dedications"
  on public.messages
  for select
  to authenticated
  using (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

-- Only admins can update dedications (moderation)
create policy "Admins can update dedications"
  on public.messages
  for update
  to authenticated
  using (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  )
  with check (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

-- Only admins can delete dedications (moderation)
create policy "Admins can delete dedications"
  on public.messages
  for delete
  to authenticated
  using (
    ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
  );

-- Enable Realtime for admin moderation dashboard
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
end
$$;
