-- =========================================================
-- LEGACY SPORTS LEAGUE
-- AUCTIONS TABLE
-- =========================================================

create table if not exists public.auctions (
  id uuid primary key default gen_random_uuid(),

  title text not null,

  season text,

  auction_date date,

  player_name text,

  team_id uuid references public.teams(id)
    on delete set null,

  player_image_url text,

  bid_amount numeric(12, 2),

  description text,

  display_order integer not null default 1,

  is_featured boolean not null default false,

  is_active boolean not null default true,

  created_at timestamptz not null default now(),

  updated_at timestamptz not null default now()
);


-- =========================================================
-- ROW LEVEL SECURITY
-- =========================================================

alter table public.auctions enable row level security;


-- =========================================================
-- ADMIN: SELECT
-- =========================================================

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


-- =========================================================
-- ADMIN: INSERT
-- =========================================================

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


-- =========================================================
-- ADMIN: UPDATE
-- =========================================================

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


-- =========================================================
-- ADMIN: DELETE
-- =========================================================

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


-- =========================================================
-- PUBLIC: VIEW ACTIVE AUCTIONS
-- =========================================================

drop policy if exists "Public can view active auctions"
on public.auctions;

create policy "Public can view active auctions"
on public.auctions
for select
to anon, authenticated
using (
  is_active = true
);


-- =========================================================
-- UPDATED_AT FUNCTION
-- =========================================================

create or replace function public.update_auctions_updated_at()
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

drop trigger if exists auctions_updated_at
on public.auctions;

create trigger auctions_updated_at
before update on public.auctions
for each row
execute function public.update_auctions_updated_at();