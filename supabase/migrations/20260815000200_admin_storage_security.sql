-- ============================================================
-- LEGACY SPORTS LEAGUE
-- Admin + Storage Security
-- ============================================================

-- ============================================================
-- ADMIN USERS
-- Links Supabase Auth users to application administrators.
-- ============================================================

create table public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;


-- ============================================================
-- ADMIN CHECK FUNCTION
-- ============================================================

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;


-- ============================================================
-- ADMIN USERS POLICY
-- ============================================================

create policy "Admins can read their admin record"
on public.admin_users
for select
to authenticated
using (user_id = auth.uid());


-- ============================================================
-- STORAGE
-- Public visitors can VIEW images.
-- Only admins can INSERT / UPDATE / DELETE images.
-- ============================================================

create policy "Public can view site assets"
on storage.objects
for select
to anon, authenticated
using (
  bucket_id in (
    'site-assets',
    'hero-images',
    'team-images',
    'player-images',
    'moment-images',
    'auction-images',
    'about-images'
  )
);


create policy "Admins can upload website images"
on storage.objects
for insert
to authenticated
with check (
  bucket_id in (
    'site-assets',
    'hero-images',
    'team-images',
    'player-images',
    'moment-images',
    'auction-images',
    'about-images'
  )
  and public.is_admin()
);


create policy "Admins can update website images"
on storage.objects
for update
to authenticated
using (
  bucket_id in (
    'site-assets',
    'hero-images',
    'team-images',
    'player-images',
    'moment-images',
    'auction-images',
    'about-images'
  )
  and public.is_admin()
)
with check (
  bucket_id in (
    'site-assets',
    'hero-images',
    'team-images',
    'player-images',
    'moment-images',
    'auction-images',
    'about-images'
  )
  and public.is_admin()
);


create policy "Admins can delete website images"
on storage.objects
for delete
to authenticated
using (
  bucket_id in (
    'site-assets',
    'hero-images',
    'team-images',
    'player-images',
    'moment-images',
    'auction-images',
    'about-images'
  )
  and public.is_admin()
);