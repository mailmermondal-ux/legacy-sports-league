-- ============================================================
-- HERO SLIDES ADMIN POLICIES
-- ============================================================

create policy "Admins can read all hero slides"
on public.hero_slides
for select
to authenticated
using (
  public.is_admin()
);

create policy "Admins can create hero slides"
on public.hero_slides
for insert
to authenticated
with check (
  public.is_admin()
);

create policy "Admins can update hero slides"
on public.hero_slides
for update
to authenticated
using (
  public.is_admin()
)
with check (
  public.is_admin()
);

create policy "Admins can delete hero slides"
on public.hero_slides
for delete
to authenticated
using (
  public.is_admin()
);