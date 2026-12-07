create extension if not exists pgcrypto;

create or replace function public.current_app_region()
returns text
language sql
stable
as $$
  select case
    when coalesce(
      nullif(current_setting('request.headers', true), '')::jsonb ->> 'x-app-region',
      ''
    ) in ('de', 'au')
      then nullif(current_setting('request.headers', true), '')::jsonb ->> 'x-app-region'
    else null
  end;
$$;

create table if not exists public.users (
  uid uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text not null default '',
  role text not null default 'reporter'
    check (role in ('admin', 'reporter', 'editor', 'viewer')),
  "createdAt" timestamptz not null default now(),
  "lastLogin" timestamptz,
  "avatarUrl" text,
  "assignedProfiles" text[] not null default '{}'
);

create table if not exists public."googleProfiles" (
  id uuid primary key default gen_random_uuid(),
  region text not null default public.current_app_region()
    check (region in ('de', 'au')),
  name text not null,
  "clientEmail" text,
  "whatsappNumber" text,
  "profileUrl" text not null default '',
  "profileImage" text not null default '',
  "isVerified" boolean not null default false,
  bio text not null default '',
  location text not null default '',
  "reviewCount" integer not null default 0,
  "photoCount" integer not null default 0,
  "contributionLevel" text not null default '',
  "addedAt" timestamptz not null default now(),
  "lastUpdated" timestamptz not null default now(),
  tags text[] not null default '{}',
  notes text not null default '',
  status text not null default 'active'
    check (status in ('active', 'inactive', 'suspended')),
  category text,
  rating numeric,
  "priceLevel" text,
  "phoneNumber" text,
  website text,
  hours text,
  "isUserProfile" boolean not null default false,
  "reviewBreakdown" jsonb
);

create table if not exists public."reviewQueue" (
  id uuid primary key default gen_random_uuid(),
  region text not null default public.current_app_region()
    check (region in ('de', 'au')),
  "reviewLink" text not null,
  "addedAt" timestamptz not null default now(),
  price numeric not null default 0,
  reporter text not null default '',
  "profileId" text,
  reviewer text,
  "reviewText" text,
  notes text,
  status text not null default 'pending'
    check (status in ('pending', 'added', 'processed', 'removed')),
  "invoiceId" text,
  "hasOwnerResponse" boolean not null default false
);

create table if not exists public."reviewRemovalRequests" (
  id uuid primary key default gen_random_uuid(),
  region text not null default public.current_app_region()
    check (region in ('de', 'au')),
  "reviewLink" text not null,
  reviewer text not null default '',
  "reviewText" text not null default '',
  "contactName" text not null default '',
  "contactEmail" text not null default '',
  signature text not null default '',
  "companyName" text not null default '',
  "representedHolder" text,
  "submittedDate" timestamptz not null default now(),
  status text not null default 'PENDING'
    check (status in ('PENDING', 'COMPLETED', 'FAILED')),
  headless boolean not null default false,
  attempts integer not null default 1,
  "screenshotUrl" text,
  "lastChecked" timestamptz,
  "trackingId" text,
  price numeric not null default 0,
  reporter text not null default '',
  "profileId" text,
  "invoiceId" text
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  region text not null default public.current_app_region()
    check (region in ('de', 'au')),
  "customerName" text not null,
  "invoiceDate" timestamptz not null default now(),
  total numeric not null default 0,
  items jsonb not null default '[]'::jsonb,
  status text not null default 'unpaid'
    check (status in ('paid', 'unpaid', 'overdue')),
  "profileId" text,
  "reviewIds" text[] not null default '{}',
  "lexofficeId" text,
  "qrCodeUrl" text,
  "createdAt" timestamptz not null default now()
);

create table if not exists public.templates (
  id text not null,
  region text not null default public.current_app_region()
    check (region in ('de', 'au')),
  name text not null,
  content text not null,
  description text,
  category text,
  country text,
  "isDefault" boolean not null default false,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now(),
  primary key (id, region)
);

alter table public."googleProfiles"
  add column if not exists region text not null default 'de';
alter table public."googleProfiles"
  alter column region set default public.current_app_region();
alter table public."reviewQueue"
  add column if not exists region text not null default 'de';
alter table public."reviewQueue"
  alter column region set default public.current_app_region();
alter table public."reviewRemovalRequests"
  add column if not exists region text not null default 'de';
alter table public."reviewRemovalRequests"
  alter column region set default public.current_app_region();
alter table public.invoices
  add column if not exists region text not null default 'de';
alter table public.invoices
  alter column region set default public.current_app_region();
alter table public.templates
  add column if not exists region text not null default 'de';

do $$
declare
  primary_key_name text;
begin
  select constraint_name
  into primary_key_name
  from information_schema.table_constraints
  where table_schema = 'public'
    and table_name = 'templates'
    and constraint_type = 'PRIMARY KEY';

  if primary_key_name is not null then
    execute format('alter table public.templates drop constraint %I', primary_key_name);
  end if;

  alter table public.templates add primary key (id, region);
end;
$$;

create or replace function public.enforce_app_region()
returns trigger
language plpgsql
as $$
declare
  request_region text := public.current_app_region();
begin
  if request_region is null then
    raise exception 'A valid x-app-region header is required';
  end if;

  if tg_op = 'INSERT' then
    new.region := request_region;
  elsif old.region <> request_region then
    raise exception 'The record belongs to a different application region';
  else
    new.region := old.region;
  end if;

  return new;
end;
$$;

drop trigger if exists set_google_profile_region on public."googleProfiles";
create trigger set_google_profile_region
  before insert or update on public."googleProfiles"
  for each row execute procedure public.enforce_app_region();
drop trigger if exists set_review_queue_region on public."reviewQueue";
create trigger set_review_queue_region
  before insert or update on public."reviewQueue"
  for each row execute procedure public.enforce_app_region();
drop trigger if exists set_review_request_region on public."reviewRemovalRequests";
create trigger set_review_request_region
  before insert or update on public."reviewRemovalRequests"
  for each row execute procedure public.enforce_app_region();
drop trigger if exists set_invoice_region on public.invoices;
create trigger set_invoice_region
  before insert or update on public.invoices
  for each row execute procedure public.enforce_app_region();
drop trigger if exists set_template_region on public.templates;
create trigger set_template_region
  before insert or update on public.templates
  for each row execute procedure public.enforce_app_region();

create index if not exists google_profiles_region_idx
  on public."googleProfiles" (region);
create index if not exists review_queue_region_idx
  on public."reviewQueue" (region);
create index if not exists review_requests_region_idx
  on public."reviewRemovalRequests" (region);
create index if not exists invoices_region_idx on public.invoices (region);

create or replace function public.current_user_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users
    where uid = (select auth.uid()) and role = 'admin'
  );
$$;

create or replace function public.create_user_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (uid, email, name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'name', ''),
    'reporter'
  )
  on conflict (uid) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.create_user_profile();

create or replace function public.protect_user_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select auth.uid()) is not null
    and (select auth.uid()) <> old.uid
    and not public.current_user_is_admin() then
    raise exception 'Only administrators may update another user profile';
  end if;

  if (select auth.uid()) = old.uid and not public.current_user_is_admin()
    and new.role is distinct from old.role then
    raise exception 'Users may not change their own role';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_user_role on public.users;
create trigger protect_user_role
  before update on public.users
  for each row execute procedure public.protect_user_role();

create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select auth.uid()) is not null
    and not public.current_user_is_admin()
    and (to_jsonb(new) - 'notes') is distinct from (to_jsonb(old) - 'notes') then
    raise exception 'Only administrators may change profile fields other than notes';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_fields on public."googleProfiles";
create trigger protect_profile_fields
  before update on public."googleProfiles"
  for each row execute procedure public.protect_profile_fields();

alter table public.users enable row level security;
alter table public."googleProfiles" enable row level security;
alter table public."reviewQueue" enable row level security;
alter table public."reviewRemovalRequests" enable row level security;
alter table public.invoices enable row level security;
alter table public.templates enable row level security;

drop policy if exists "users_select_self_or_admin" on public.users;
create policy "users_select_self_or_admin" on public.users
  for select to authenticated
  using (uid = (select auth.uid()) or public.current_user_is_admin());
drop policy if exists "users_update_self_or_admin" on public.users;
create policy "users_update_self_or_admin" on public.users
  for update to authenticated
  using (uid = (select auth.uid()) or public.current_user_is_admin())
  with check (uid = (select auth.uid()) or public.current_user_is_admin());
drop policy if exists "users_delete_admin" on public.users;
create policy "users_delete_admin" on public.users
  for delete to authenticated using (public.current_user_is_admin());

drop policy if exists "profiles_read_authenticated" on public."googleProfiles";
create policy "profiles_read_authenticated" on public."googleProfiles"
  for select to authenticated using (region = public.current_app_region());
drop policy if exists "profiles_insert_authenticated" on public."googleProfiles";
create policy "profiles_insert_authenticated" on public."googleProfiles"
  for insert to authenticated with check (region = public.current_app_region());
drop policy if exists "profiles_update_authenticated" on public."googleProfiles";
create policy "profiles_update_authenticated" on public."googleProfiles"
  for update to authenticated
  using (region = public.current_app_region())
  with check (region = public.current_app_region());
drop policy if exists "profiles_delete_admin" on public."googleProfiles";
create policy "profiles_delete_admin" on public."googleProfiles"
  for delete to authenticated
  using (public.current_user_is_admin() and region = public.current_app_region());

drop policy if exists "queue_read_authenticated" on public."reviewQueue";
create policy "queue_read_authenticated" on public."reviewQueue"
  for select to authenticated using (region = public.current_app_region());
drop policy if exists "queue_insert_authenticated" on public."reviewQueue";
create policy "queue_insert_authenticated" on public."reviewQueue"
  for insert to authenticated with check (region = public.current_app_region());
drop policy if exists "queue_update_admin" on public."reviewQueue";
create policy "queue_update_admin" on public."reviewQueue"
  for update to authenticated
  using (public.current_user_is_admin() and region = public.current_app_region())
  with check (public.current_user_is_admin() and region = public.current_app_region());
drop policy if exists "queue_delete_admin" on public."reviewQueue";
create policy "queue_delete_admin" on public."reviewQueue"
  for delete to authenticated
  using (public.current_user_is_admin() and region = public.current_app_region());

drop policy if exists "requests_read_authenticated" on public."reviewRemovalRequests";
create policy "requests_read_authenticated" on public."reviewRemovalRequests"
  for select to authenticated using (region = public.current_app_region());
drop policy if exists "requests_insert_authenticated" on public."reviewRemovalRequests";
create policy "requests_insert_authenticated" on public."reviewRemovalRequests"
  for insert to authenticated with check (region = public.current_app_region());
drop policy if exists "requests_update_admin" on public."reviewRemovalRequests";
create policy "requests_update_admin" on public."reviewRemovalRequests"
  for update to authenticated
  using (public.current_user_is_admin() and region = public.current_app_region())
  with check (public.current_user_is_admin() and region = public.current_app_region());
drop policy if exists "requests_delete_admin" on public."reviewRemovalRequests";
create policy "requests_delete_admin" on public."reviewRemovalRequests"
  for delete to authenticated
  using (public.current_user_is_admin() and region = public.current_app_region());

drop policy if exists "invoices_admin_all" on public.invoices;
create policy "invoices_admin_all" on public.invoices
  for all to authenticated
  using (public.current_user_is_admin() and region = public.current_app_region())
  with check (public.current_user_is_admin() and region = public.current_app_region());

drop policy if exists "templates_read_authenticated" on public.templates;
create policy "templates_read_authenticated" on public.templates
  for select to authenticated using (region = public.current_app_region());
drop policy if exists "templates_admin_all" on public.templates;
create policy "templates_admin_all" on public.templates
  for all to authenticated
  using (public.current_user_is_admin() and region = public.current_app_region())
  with check (public.current_user_is_admin() and region = public.current_app_region());

insert into storage.buckets (id, name, public)
values ('invoices', 'invoices', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "invoice_qr_admin_upload" on storage.objects;
create policy "invoice_qr_admin_upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'invoices' and public.current_user_is_admin());
drop policy if exists "invoice_qr_admin_update" on storage.objects;
create policy "invoice_qr_admin_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'invoices' and public.current_user_is_admin())
  with check (bucket_id = 'invoices' and public.current_user_is_admin());

do $$
declare
  table_name text;
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach table_name in array array['users', 'googleProfiles'] loop
      if not exists (
        select 1
        from pg_publication_tables
        where pubname = 'supabase_realtime'
          and schemaname = 'public'
          and tablename = table_name
      ) then
        execute format('alter publication supabase_realtime add table public.%I', table_name);
      end if;
    end loop;
  end if;
end;
$$;
