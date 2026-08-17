-- =========================================================
-- LEGACY SPORTS LEAGUE
-- COMPLETE AUCTIONS SCHEMA FIX
-- =========================================================

-- ---------------------------------------------------------
-- ADD / REPAIR REQUIRED COLUMNS
-- ---------------------------------------------------------

alter table public.auctions
add column if not exists title text;

alter table public.auctions
add column if not exists season text;

alter table public.auctions
add column if not exists auction_date date;

alter table public.auctions
add column if not exists player_name text;

alter table public.auctions
add column if not exists team_id uuid;

alter table public.auctions
add column if not exists player_image_url text;

alter table public.auctions
add column if not exists bid_amount numeric(12, 2);

alter table public.auctions
add column if not exists description text;

alter table public.auctions
add column if not exists display_order integer;

alter table public.auctions
add column if not exists is_featured boolean;

alter table public.auctions
add column if not exists is_active boolean;

alter table public.auctions
add column if not exists created_at timestamptz;

alter table public.auctions
add column if not exists updated_at timestamptz;


-- ---------------------------------------------------------
-- SET DEFAULTS
-- ---------------------------------------------------------

alter table public.auctions
alter column display_order set default 1;

alter table public.auctions
alter column is_featured set default false;

alter table public.auctions
alter column is_active set default true;

alter table public.auctions
alter column created_at set default now();

alter table public.auctions
alter column updated_at set default now();


-- ---------------------------------------------------------
-- REPAIR EXISTING NULL VALUES
-- ---------------------------------------------------------

update public.auctions
set display_order = 1
where display_order is null;

update public.auctions
set is_featured = false
where is_featured is null;

update public.auctions
set is_active = true
where is_active is null;

update public.auctions
set created_at = now()
where created_at is null;

update public.auctions
set updated_at = now()
where updated_at is null;


-- ---------------------------------------------------------
-- FOREIGN KEY: AUCTION → TEAM
-- ---------------------------------------------------------

alter table public.auctions
drop constraint if exists auctions_team_id_fkey;

alter table public.auctions
add constraint auctions_team_id_fkey
foreign key (team_id)
references public.teams(id)
on delete set null;


-- ---------------------------------------------------------
-- ENABLE RLS
-- ---------------------------------------------------------

alter table public.auctions enable row level security;


-- ---------------------------------------------------------
-- ADMIN SELECT
-- ---------------------------------------------------------

drop policy if exists "Admins can view auctions"
on public.auctions;

create policy "Admins can view auctions"
on public.auctions
for select
to authenticated
using (
  exists (
    select 1
    from public.admin_users
    where admin_users.user_id = auth.uid()
  )
);


-- ---------------------------------------------------------
-- ADMIN INSERT
-- ---------------------------------------------------------

drop policy if exists "Admins can insert auctions"
on public.auctions;

create policy "Admins can insert auctions"
on public.auctions
for insert
to authenticated
with check (
  exists (
    select 1
    from public.admin_users
    where admin_users.user_id = auth.uid()
  )
);


-- ---------------------------------------------------------
-- ADMIN UPDATE
-- ---------------------------------------------------------

drop policy if exists "Admins can update auctions"
on public.auctions;

create policy "Admins can update auctions"
on public.auctions
for update
to authenticated
using (
  exists (
    select 1
    from public.admin_users
    where admin_users.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.admin_users
    where admin_users.user_id = auth.uid()
  )
);


-- ---------------------------------------------------------
-- ADMIN DELETE
-- ---------------------------------------------------------

drop policy if exists "Admins can delete auctions"
on public.auctions;

create policy "Admins can delete auctions"
on public.auctions
for delete
to authenticated
using (
  exists (
    select 1
    from public.admin_users
    where admin_users.user_id = auth.uid()
  )
);


-- ---------------------------------------------------------
-- PUBLIC READ
-- ---------------------------------------------------------

drop policy if exists "Public can view active auctions"
on public.auctions;

create policy "Public can view active auctions"
on public.auctions
for select
to anon, authenticated
using (
  is_active = true
);


-- ---------------------------------------------------------
-- UPDATED_AT FUNCTION
-- ---------------------------------------------------------

create or replace function public.update_auctions_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;


-- ---------------------------------------------------------
-- UPDATED_AT TRIGGER
-- ---------------------------------------------------------

drop trigger if exists auctions_updated_at
on public.auctions;

create trigger auctions_updated_at
before update on public.auctions
for each row
execute function public.update_auctions_updated_at();


-- ---------------------------------------------------------
-- REFRESH POSTGREST SCHEMA CACHE
-- ---------------------------------------------------------

notify pgrst, 'reload schema';