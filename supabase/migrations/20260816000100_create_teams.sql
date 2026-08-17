create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),

  name text not null,
  slug text not null unique,

  description text,

  logo_url text,
  image_url text,

  player_count integer not null default 11,

  accent_color text,

  display_order integer not null default 1,

  is_active boolean not null default true,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);


-- Enable Row Level Security

alter table public.teams enable row level security;


-- Admins can view teams

drop policy if exists "Admins can view teams"
on public.teams;

create policy "Admins can view teams"
on public.teams
for select
to authenticated
using (
  exists (
    select 1
    from public.admin_users
    where admin_users.user_id = auth.uid()
  )
);


-- Admins can insert teams

drop policy if exists "Admins can insert teams"
on public.teams;

create policy "Admins can insert teams"
on public.teams
for insert
to authenticated
with check (
  exists (
    select 1
    from public.admin_users
    where admin_users.user_id = auth.uid()
  )
);


-- Admins can update teams

drop policy if exists "Admins can update teams"
on public.teams;

create policy "Admins can update teams"
on public.teams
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


-- Admins can delete teams

drop policy if exists "Admins can delete teams"
on public.teams;

create policy "Admins can delete teams"
on public.teams
for delete
to authenticated
using (
  exists (
    select 1
    from public.admin_users
    where admin_users.user_id = auth.uid()
  )
);


-- Updated-at trigger function

create or replace function public.update_teams_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;


drop trigger if exists teams_updated_at
on public.teams;

create trigger teams_updated_at
before update on public.teams
for each row
execute function public.update_teams_updated_at();