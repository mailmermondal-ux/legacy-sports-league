-- =========================================================
-- ADD TEAM RELATIONSHIP TO AUCTIONS
-- =========================================================

-- Add the missing team_id column
alter table public.auctions
add column if not exists team_id uuid;


-- =========================================================
-- CREATE FOREIGN KEY
-- =========================================================

alter table public.auctions
drop constraint if exists auctions_team_id_fkey;

alter table public.auctions
add constraint auctions_team_id_fkey
foreign key (team_id)
references public.teams(id)
on delete set null;


-- =========================================================
-- REFRESH POSTGREST SCHEMA CACHE
-- =========================================================

notify pgrst, 'reload schema';