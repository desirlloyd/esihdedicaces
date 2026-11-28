-- Allow anonymous visitors (anon) to submit dedications without user accounts.
-- Admin access remains restricted to authenticated admins (app_metadata.role = 'admin').

alter table public.messages
  alter column user_id drop default;

drop policy if exists "Authenticated users can insert own dedications" on public.messages;
drop policy if exists "Anyone can submit a dedication anonymously" on public.messages;

grant insert on table public.messages to anon;

create policy "Anyone can submit a dedication anonymously"
  on public.messages
  for insert
  to anon, authenticated
  with check (
    char_length(btrim(text)) between 1 and 500
  );
