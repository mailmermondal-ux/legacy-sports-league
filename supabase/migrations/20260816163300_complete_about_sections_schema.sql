-- =========================================================
-- COMPLETE ABOUT SECTIONS SCHEMA
-- =========================================================

alter table public.about_sections

  add column if not exists section_key text,

  add column if not exists title text,

  add column if not exists subtitle text,

  add column if not exists description text,

  add column if not exists image_url text,

  add column if not exists mission text,

  add column if not exists vision text,

  add column if not exists stat_one_label text,

  add column if not exists stat_one_value text,

  add column if not exists stat_two_label text,

  add column if not exists stat_two_value text,

  add column if not exists stat_three_label text,

  add column if not exists stat_three_value text,

  add column if not exists stat_four_label text,

  add column if not exists stat_four_value text,

  add column if not exists display_order integer default 1,

  add column if not exists is_active boolean default true,

  add column if not exists created_at timestamptz default now(),

  add column if not exists updated_at timestamptz default now();


-- =========================================================
-- DEFAULTS
-- =========================================================

update public.about_sections
set display_order = 1
where display_order is null;

update public.about_sections
set is_active = true
where is_active is null;


-- =========================================================
-- SECTION KEY
-- =========================================================

update public.about_sections
set section_key = 'main'
where section_key is null;


-- =========================================================
-- UNIQUE SECTION KEY
-- =========================================================

create unique index if not exists
about_sections_section_key_unique_idx
on public.about_sections(section_key);


-- =========================================================
-- INDEXES
-- =========================================================

create index if not exists
about_sections_display_order_idx
on public.about_sections(display_order);

create index if not exists
about_sections_active_idx
on public.about_sections(is_active);


-- =========================================================
-- UPDATED AT FUNCTION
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


-- =========================================================
-- UPDATED AT TRIGGER
-- =========================================================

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


-- Remove old policies if they exist

drop policy if exists
"Public can view active about sections"
on public.about_sections;

drop policy if exists
"Admins can manage about sections"
on public.about_sections;

drop policy if exists
"Admins can insert about sections"
on public.about_sections;

drop policy if exists
"Admins can update about sections"
on public.about_sections;

drop policy if exists
"Admins can delete about sections"
on public.about_sections;


-- =========================================================
-- PUBLIC READ
-- =========================================================

create policy
"Public can view active about sections"
on public.about_sections
for select
to anon, authenticated
using (
  is_active = true
);


-- =========================================================
-- ADMIN INSERT
-- =========================================================

create policy
"Admins can insert about sections"
on public.about_sections
for insert
to authenticated
with check (
  public.is_admin_user()
);


-- =========================================================
-- ADMIN UPDATE
-- =========================================================

create policy
"Admins can update about sections"
on public.about_sections
for update
to authenticated
using (
  public.is_admin_user()
)
with check (
  public.is_admin_user()
);


-- =========================================================
-- ADMIN DELETE
-- =========================================================

create policy
"Admins can delete about sections"
on public.about_sections
for delete
to authenticated
using (
  public.is_admin_user()
);