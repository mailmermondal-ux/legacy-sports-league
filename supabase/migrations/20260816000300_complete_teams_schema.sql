-- =========================================================
-- LEGACY SPORTS LEAGUE
-- Complete Teams Schema
-- =========================================================

alter table public.teams
add column if not exists name text;

alter table public.teams
add column if not exists slug text;

alter table public.teams
add column if not exists description text;

alter table public.teams
add column if not exists logo_url text;

alter table public.teams
add column if not exists image_url text;

alter table public.teams
add column if not exists player_count integer;

alter table public.teams
add column if not exists accent_color text;

alter table public.teams
add column if not exists display_order integer;

alter table public.teams
add column if not exists is_active boolean;

alter table public.teams
add column if not exists created_at timestamptz;

alter table public.teams
add column if not exists updated_at timestamptz;


-- =========================================================
-- DEFAULT VALUES
-- =========================================================

alter table public.teams
alter column player_count
set default 11;

alter table public.teams
alter column display_order
set default 1;

alter table public.teams
alter column is_active
set default true;

alter table public.teams
alter column created_at
set default now();

alter table public.teams
alter column updated_at
set default now();


-- =========================================================
-- UNIQUE SLUG
-- =========================================================

create unique index if not exists teams_slug_unique
on public.teams(slug);


-- =========================================================
-- UPDATED_AT FUNCTION
-- =========================================================

create or replace function public.update_teams_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;


-- =========================================================
-- UPDATED_AT TRIGGER
-- =========================================================

drop trigger if exists teams_updated_at
on public.teams;

create trigger teams_updated_at
before update on public.teams
for each row
execute function public.update_teams_updated_at();