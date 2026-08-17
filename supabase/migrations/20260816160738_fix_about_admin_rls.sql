-- =========================================================
-- FIX ABOUT SECTIONS ADMIN ACCESS
-- =========================================================

-- Create a secure helper function for checking admins.
-- SECURITY DEFINER allows this function to check admin_users
-- without being blocked by admin_users' own RLS policies.

create or replace function public.is_admin_user()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.admin_users
    where admin_users.user_id = auth.uid()
  );
$$;


-- Prevent normal users from executing this function directly.
revoke all on function public.is_admin_user() from public;

grant execute on function public.is_admin_user()
to authenticated;


-- =========================================================
-- ABOUT SECTIONS RLS
-- =========================================================

alter table public.about_sections enable row level security;


-- Remove the old policies.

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