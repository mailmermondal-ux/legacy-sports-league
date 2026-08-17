-- =========================================================
-- LEGACY SPORTS LEAGUE
-- MOMENTS TABLE
-- =========================================================

create table if not exists public.moments (
  id uuid primary key default gen_random_uuid(),

  title text not null,

  player_name text not null,

  team_id uuid references public.teams(id)
    on delete set null,

  description text,

  image_url text,

  moment_date date,

  display_order integer not null default 1,

  is_featured boolean not null default false,

  is_active boolean not null default true,

  created_at timestamptz not null default now(),

  updated_at timestamptz not null default now()
);


-- =========================================================
-- RLS
-- =========================================================

alter table public.moments enable row level security;


-- ADMIN SELECT

drop policy if exists "Admins can view moments"
on public.moments;

create policy "Admins can view moments"
on public.moments
for select
to authenticated
using (
  exists (
    select 1
    from public.admin_users
    where admin_users.user_id = auth.uid()
  )
);


-- ADMIN INSERT

drop policy if exists "Admins can insert moments"
on public.moments;

create policy "Admins can insert moments"
on public.moments
for insert
to authenticated
with check (
  exists (
    select 1
    from public.admin_users
    where admin_users.user_id = auth.uid()
  )
);


-- ADMIN UPDATE

drop policy if exists "Admins can update moments"
on public.moments;

create policy "Admins can update moments"
on public.moments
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


-- ADMIN DELETE

drop policy if exists "Admins can delete moments"
on public.moments;

create policy "Admins can delete moments"
on public.moments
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
-- PUBLIC READ
-- =========================================================

drop policy if exists "Public can view active moments"
on public.moments;

create policy "Public can view active moments"
on public.moments
for select
to anon, authenticated
using (
  is_active = true
);


-- =========================================================
-- UPDATED AT
-- =========================================================

create or replace function public.update_moments_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;


drop trigger if exists moments_updated_at
on public.moments;

create trigger moments_updated_at
before update on public.moments
for each row
execute function public.update_moments_updated_at();