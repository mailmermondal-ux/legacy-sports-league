create extension if not exists "pgcrypto";

-- ============================================================
-- SITE SETTINGS
-- ============================================================

create table public.site_settings (
  id uuid primary key default gen_random_uuid(),
  site_name text not null default 'Legacy Sports League',
  logo_url text,
  phone text,
  email text,
  address text,
  facebook_url text,
  instagram_url text,
  youtube_url text,
  twitter_url text,
  footer_text text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- HERO SLIDES
-- ============================================================

create table public.hero_slides (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  highlight_text text,
  description text,
  image_url text not null,
  button_one_text text,
  button_one_url text,
  button_two_text text,
  button_two_url text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- TEAMS
-- ============================================================

create table public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  short_name text,
  logo_url text,
  image_url text,
  primary_color text,
  secondary_color text,
  player_count integer not null default 0,
  description text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- PLAYERS
-- ============================================================

create table public.players (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references public.teams(id) on delete set null,
  name text not null,
  photo_url text,
  jersey_number integer,
  role text,
  description text,
  is_captain boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- MOMENTS
-- ============================================================

create table public.moments (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  player_name text,
  team_name text,
  player_id uuid references public.players(id) on delete set null,
  team_id uuid references public.teams(id) on delete set null,
  image_url text not null,
  description text,
  moment_date date,
  display_order integer not null default 0,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- AUCTIONS
-- ============================================================

create table public.auctions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  image_url text,
  auction_date date,
  season_name text,
  display_order integer not null default 0,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- FEATURES
-- ============================================================

create table public.features (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  icon text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- ABOUT PAGE
-- ============================================================

create table public.about_sections (
  id uuid primary key default gen_random_uuid(),
  section_key text not null unique,
  title text not null,
  subtitle text,
  content text,
  image_url text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- CONTACT SETTINGS
-- ============================================================

create table public.contact_settings (
  id uuid primary key default gen_random_uuid(),
  heading text default 'Get In Touch',
  description text,
  phone text,
  email text,
  address text,
  latitude numeric,
  longitude numeric,
  map_url text,
  facebook_url text,
  instagram_url text,
  youtube_url text,
  twitter_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- CONTACT MESSAGES
-- ============================================================

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text,
  message text not null,
  status text not null default 'new'
    check (status in ('new', 'read', 'replied', 'archived')),
  created_at timestamptz not null default now()
);

-- ============================================================
-- INDEXES
-- ============================================================

create index idx_hero_slides_order
  on public.hero_slides(display_order);

create index idx_teams_order
  on public.teams(display_order);

create index idx_players_team
  on public.players(team_id);

create index idx_moments_order
  on public.moments(display_order);

create index idx_moments_featured
  on public.moments(is_featured);

create index idx_auctions_order
  on public.auctions(display_order);

create index idx_auctions_featured
  on public.auctions(is_featured);

create index idx_features_order
  on public.features(display_order);

create index idx_about_sections_order
  on public.about_sections(display_order);

create index idx_contact_messages_status
  on public.contact_messages(status);

create index idx_contact_messages_created
  on public.contact_messages(created_at desc);

-- ============================================================
-- UPDATED_AT FUNCTION
-- ============================================================

create or replace function public.update_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================
-- UPDATED_AT TRIGGERS
-- ============================================================

create trigger update_site_settings_updated_at
before update on public.site_settings
for each row execute function public.update_updated_at();

create trigger update_hero_slides_updated_at
before update on public.hero_slides
for each row execute function public.update_updated_at();

create trigger update_teams_updated_at
before update on public.teams
for each row execute function public.update_updated_at();

create trigger update_players_updated_at
before update on public.players
for each row execute function public.update_updated_at();

create trigger update_moments_updated_at
before update on public.moments
for each row execute function public.update_updated_at();

create trigger update_auctions_updated_at
before update on public.auctions
for each row execute function public.update_updated_at();

create trigger update_features_updated_at
before update on public.features
for each row execute function public.update_updated_at();

create trigger update_about_sections_updated_at
before update on public.about_sections
for each row execute function public.update_updated_at();

create trigger update_contact_settings_updated_at
before update on public.contact_settings
for each row execute function public.update_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table public.site_settings enable row level security;
alter table public.hero_slides enable row level security;
alter table public.teams enable row level security;
alter table public.players enable row level security;
alter table public.moments enable row level security;
alter table public.auctions enable row level security;
alter table public.features enable row level security;
alter table public.about_sections enable row level security;
alter table public.contact_settings enable row level security;
alter table public.contact_messages enable row level security;

-- ============================================================
-- PUBLIC READ POLICIES
-- ============================================================

create policy "Public can read site settings"
on public.site_settings
for select
to anon, authenticated
using (true);

create policy "Public can read active hero slides"
on public.hero_slides
for select
to anon, authenticated
using (is_active = true);

create policy "Public can read active teams"
on public.teams
for select
to anon, authenticated
using (is_active = true);

create policy "Public can read active players"
on public.players
for select
to anon, authenticated
using (is_active = true);

create policy "Public can read active moments"
on public.moments
for select
to anon, authenticated
using (is_active = true);

create policy "Public can read active auctions"
on public.auctions
for select
to anon, authenticated
using (is_active = true);

create policy "Public can read active features"
on public.features
for select
to anon, authenticated
using (is_active = true);

create policy "Public can read active about sections"
on public.about_sections
for select
to anon, authenticated
using (is_active = true);

create policy "Public can read contact settings"
on public.contact_settings
for select
to anon, authenticated
using (true);

-- ============================================================
-- CONTACT FORM
-- ============================================================

create policy "Anyone can submit contact messages"
on public.contact_messages
for insert
to anon, authenticated
with check (true);

-- ============================================================
-- INITIAL DATA
-- ============================================================

insert into public.site_settings (
  site_name,
  footer_text
)
values (
  'Legacy Sports League',
  '© 2026 Legacy Sports League. All Rights Reserved.'
);

insert into public.contact_settings (
  heading,
  description
)
values (
  'Get In Touch',
  'Have questions or want to know more about the league? We would love to hear from you.'
);

insert into public.features (
  title,
  description,
  icon,
  display_order
)
values
(
  'Competitive Tournaments',
  'Competitive cricket tournaments and exciting battles.',
  'trophy',
  1
),
(
  'Unforgettable Moments',
  'Moments that players and supporters remember forever.',
  'star',
  2
),
(
  'Strong Community & Bonds',
  'Building friendships and a stronger cricket community.',
  'users',
  3
),
(
  'Legacy That Lives On',
  'Creating memories that last beyond the game.',
  'award',
  4
);