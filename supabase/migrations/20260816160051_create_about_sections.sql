create table if not exists public.about_sections (
  id uuid primary key default gen_random_uuid(),

  section_key text not null unique,

  title text,
  subtitle text,
  description text,

  image_url text,

  mission text,
  vision text,

  stat_one_label text,
  stat_one_value text,

  stat_two_label text,
  stat_two_value text,

  stat_three_label text,
  stat_three_value text,

  stat_four_label text,
  stat_four_value text,

  display_order integer not null default 1,

  is_active boolean not null default true,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);


-- =========================================================
-- INDEX
-- =========================================================

create index if not exists about_sections_display_order_idx
on public.about_sections(display_order);


create index if not exists about_sections_active_idx
on public.about_sections(is_active);


-- =========================================================
-- UPDATED AT
-- =========================================================

create or replace function public.update_about_sections_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;


drop trigger if exists update_about_sections_updated_at
on public.about_sections;


create trigger update_about_sections_updated_at
before update on public.about_sections
for each row
execute function public.update_about_sections_updated_at();


-- =========================================================
-- RLS
-- =========================================================

alter table public.about_sections enable row level security;


-- Public visitors can read active About sections

drop policy if exists "Public can view active about sections"
on public.about_sections;

create policy "Public can view active about sections"
on public.about_sections
for select
to anon, authenticated
using (
  is_active = true
);


-- Admins can manage About sections

drop policy if exists "Admins can manage about sections"
on public.about_sections;

create policy "Admins can manage about sections"
on public.about_sections
for all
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