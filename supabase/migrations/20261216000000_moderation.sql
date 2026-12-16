-- Organisation accounts and moderated listings.
--
-- Anyone can read approved listings. Signed-in organisations can submit and edit their own
-- listings, which always go back to 'pending' (or straight to 'approved' if the organisation is
-- trusted). Admins can read and review everything. All of this is enforced here, in the
-- database: the Angular guards only decide which pages to show.
--
-- To make someone an admin or a trusted organisation, run (in the dashboard SQL editor):
--   update public.profiles set role = 'admin' where id = (select id from auth.users where email = '…');
--   update public.profiles set trusted = true where id = (select id from auth.users where email = '…');

-- ---------------------------------------------------------------------------------------------
-- Profiles: one per signed-up user
-- ---------------------------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  organisation_name text not null default '' check (char_length(organisation_name) <= 120),
  role text not null default 'submitter' check (role in ('submitter', 'admin')),
  trusted boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- security definer so policies can call it without recursing through profiles' own RLS.
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'
  );
$$;

create policy "Users read their own profile; admins read all"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

create policy "Users update their own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Users may only change their organisation name: role and trusted are set by admins in the
-- dashboard, so a user cannot promote themselves.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (organisation_name) on public.profiles to authenticated;

-- ---------------------------------------------------------------------------------------------
-- Listings
-- ---------------------------------------------------------------------------------------------
-- Lengths match the validators in src/app/pages/submit/submit-page.ts.
create table public.listings (
  id uuid primary key default gen_random_uuid(),
  -- Null for listings added by the Baobab team (e.g. the seed data).
  owner_id uuid default auth.uid() references public.profiles (id) on delete cascade,
  type text not null check (type in ('activities', 'volunteering', 'education')),
  title text not null check (char_length(title) between 1 and 100),
  organisation text not null check (char_length(organisation) between 1 and 120),
  description text not null check (char_length(description) between 1 and 600),
  category text not null check (char_length(category) between 1 and 40),
  region text not null check (char_length(region) between 1 and 60),
  venue text check (char_length(venue) <= 200),
  schedule text not null check (char_length(schedule) between 1 and 120),
  start_date date,
  end_date date,
  cost text not null check (cost in ('free', 'low-cost')),
  cost_note text check (char_length(cost_note) <= 120),
  link text check (char_length(link) <= 500 and link ~ '^https?://'),
  contact_email text check (char_length(contact_email) <= 254),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  rejection_reason text check (char_length(rejection_reason) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles (id) on delete set null
);

create index listings_public_idx on public.listings (type, status);
create index listings_owner_idx on public.listings (owner_id);
create index listings_pending_idx on public.listings (created_at) where status = 'pending';

alter table public.listings enable row level security;

create policy "Approved listings are public"
  on public.listings for select to anon, authenticated
  using (status = 'approved');

create policy "Owners read their own listings"
  on public.listings for select to authenticated
  using (owner_id = (select auth.uid()));

create policy "Admins read all listings"
  on public.listings for select to authenticated
  using ((select public.is_admin()));

create policy "Signed-in users submit listings as themselves"
  on public.listings for insert to authenticated
  with check (owner_id = (select auth.uid()));

create policy "Owners edit their own listings"
  on public.listings for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "Admins edit all listings"
  on public.listings for update to authenticated
  using ((select public.is_admin()));

create policy "Owners delete their own listings"
  on public.listings for delete to authenticated
  using (owner_id = (select auth.uid()));

create policy "Admins delete all listings"
  on public.listings for delete to authenticated
  using ((select public.is_admin()));

-- Content columns only: owner_id, timestamps and review fields are set by defaults and the
-- trigger below. status and rejection_reason are writable so admins can review; the trigger
-- overrides them for everyone else.
revoke all on public.listings from anon, authenticated;
grant select on public.listings to anon, authenticated;
grant insert (
  type, title, organisation, description, category, region, venue, schedule,
  start_date, end_date, cost, cost_note, link, contact_email
) on public.listings to authenticated;
grant update (
  type, title, organisation, description, category, region, venue, schedule,
  start_date, end_date, cost, cost_note, link, contact_email, status, rejection_reason
) on public.listings to authenticated;
grant delete on public.listings to authenticated;

-- Maximum listings one organisation can have waiting for review at once.
create function public.max_pending_listings()
returns integer
language sql
immutable
as $$ select 10 $$;

create function public.moderate_listing()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  is_trusted boolean;
begin
  new.updated_at := now();

  -- No signed-in user: the dashboard, a migration or the seed. Trust it as written.
  if uid is null then
    return new;
  end if;

  if public.is_admin() then
    if tg_op = 'INSERT' or new.status is distinct from old.status then
      if new.status <> 'pending' then
        new.reviewed_at := now();
        new.reviewed_by := uid;
      end if;
      if new.status <> 'rejected' then
        new.rejection_reason := null;
      end if;
    end if;
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.owner_id := uid;
    if (
      select count(*) from public.listings where owner_id = uid and status = 'pending'
    ) >= public.max_pending_listings() then
      raise exception 'You already have % listings waiting for review', public.max_pending_listings()
        using errcode = 'P0001', hint = 'rate_limit';
    end if;
  else
    new.owner_id := old.owner_id;
    new.created_at := old.created_at;
  end if;

  -- Any change by a non-admin needs review again, unless the organisation is trusted.
  select trusted into is_trusted from public.profiles where id = uid;
  new.status := case when coalesce(is_trusted, false) then 'approved' else 'pending' end;
  new.rejection_reason := null;
  new.reviewed_at := null;
  new.reviewed_by := null;
  return new;
end;
$$;

create trigger listings_moderate
  before insert or update on public.listings
  for each row execute function public.moderate_listing();
