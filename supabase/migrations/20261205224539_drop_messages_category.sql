-- Les catégories ne sont plus proposées sur la page d'accueil : on retire la colonne et son index.
drop index if exists public.messages_category_idx;
alter table public.messages drop column if exists category;
