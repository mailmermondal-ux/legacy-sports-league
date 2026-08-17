-- =========================================================
-- CONTACT MESSAGES
-- =========================================================

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),

  name text,
  email text,
  phone text,

  subject text,
  message text,

  is_read boolean not null default false,

  created_at timestamptz not null default now()
);


-- =========================================================
-- ENSURE ALL REQUIRED COLUMNS EXIST
-- =========================================================

alter table public.contact_messages
  add column if not exists name text;

alter table public.contact_messages
  add column if not exists email text;

alter table public.contact_messages
  add column if not exists phone text;

alter table public.contact_messages
  add column if not exists subject text;

alter table public.contact_messages
  add column if not exists message text;

alter table public.contact_messages
  add column if not exists is_read boolean default false;

alter table public.contact_messages
  add column if not exists created_at timestamptz default now();


-- =========================================================
-- DEFAULT EXISTING DATA
-- =========================================================

update public.contact_messages
set is_read = false
where is_read is null;


-- =========================================================
-- INDEXES
-- =========================================================

create index if not exists
contact_messages_created_at_idx
on public.contact_messages(created_at desc);

create index if not exists
contact_messages_is_read_idx
on public.contact_messages(is_read);


-- =========================================================
-- RLS
-- =========================================================

alter table public.contact_messages enable row level security;


-- Remove existing policies if present

drop policy if exists
"Public can submit contact messages"
on public.contact_messages;

drop policy if exists
"Admins can view contact messages"
on public.contact_messages;

drop policy if exists
"Admins can update contact messages"
on public.contact_messages;

drop policy if exists
"Admins can delete contact messages"
on public.contact_messages;


-- =========================================================
-- PUBLIC INSERT
-- =========================================================

create policy
"Public can submit contact messages"
on public.contact_messages
for insert
to anon, authenticated
with check (
  length(trim(coalesce(name, ''))) > 0
  and length(trim(coalesce(email, ''))) > 0
  and length(trim(coalesce(message, ''))) > 0
);


-- =========================================================
-- ADMIN VIEW
-- =========================================================

create policy
"Admins can view contact messages"
on public.contact_messages
for select
to authenticated
using (
  public.is_admin_user()
);


-- =========================================================
-- ADMIN UPDATE
-- =========================================================

create policy
"Admins can update contact messages"
on public.contact_messages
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
"Admins can delete contact messages"
on public.contact_messages
for delete
to authenticated
using (
  public.is_admin_user()
);