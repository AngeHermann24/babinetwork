-- =============================================================================
-- Babi network – L'agenda networking
-- Schéma Supabase (PostgreSQL) : tables, RLS, Storage, fonctions.
-- À exécuter dans Supabase > SQL Editor. Le script est ré-exécutable.
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- Tables
-- -----------------------------------------------------------------------------

create table if not exists public.organizers (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 2 and 120),
  logo_url    text,
  created_at  timestamptz not null default now()
);

create table if not exists public.events (
  id                uuid primary key default gen_random_uuid(),
  title             text not null check (char_length(title) between 3 and 160),
  slug              text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description       text,
  start_at          timestamptz not null,
  end_at            timestamptz not null,
  location_name     text not null,
  location_address  text,
  city              text not null default 'Abidjan',
  organizer_id      uuid references public.organizers (id) on delete set null,
  registration_url  text,
  cover_image_url   text,
  category          text,
  is_published      boolean not null default false,
  is_featured       boolean not null default false,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint events_dates_check check (end_at > start_at)
);

create index if not exists events_published_start_idx on public.events (is_published, start_at);
create index if not exists events_organizer_idx on public.events (organizer_id);

create table if not exists public.calendar_clicks (
  id          uuid primary key default gen_random_uuid(),
  event_id    uuid not null references public.events (id) on delete cascade,
  provider    text not null check (provider in ('google', 'apple', 'outlook')),
  created_at  timestamptz not null default now()
);

create index if not exists calendar_clicks_event_idx on public.calendar_clicks (event_id);

create table if not exists public.registration_clicks (
  id          uuid primary key default gen_random_uuid(),
  event_id    uuid not null references public.events (id) on delete cascade,
  created_at  timestamptz not null default now()
);

create index if not exists registration_clicks_event_idx on public.registration_clicks (event_id);

create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  role        text not null default 'editor' check (role in ('admin', 'editor', 'member')),
  created_at  timestamptz not null default now()
);

-- Fiche publique de l'annuaire : une ligne par utilisateur inscrit via /inscription.
create table if not exists public.members (
  id            uuid primary key references auth.users (id) on delete cascade,
  full_name     text not null check (char_length(full_name) between 2 and 120),
  role_title    text check (role_title is null or char_length(role_title) <= 120),
  company       text check (company is null or char_length(company) <= 120),
  bio           text check (bio is null or char_length(bio) <= 600),
  photo_url     text,
  linkedin_url  text,
  is_visible    boolean not null default false,
  is_blocked    boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists members_directory_idx on public.members (is_visible, is_blocked, full_name);

-- -----------------------------------------------------------------------------
-- updated_at automatique
-- -----------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists events_set_updated_at on public.events;
create trigger events_set_updated_at
  before update on public.events
  for each row execute function public.set_updated_at();

drop trigger if exists members_set_updated_at on public.members;
create trigger members_set_updated_at
  before update on public.members
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Fonctions d'autorisation (security definer pour éviter la récursion RLS)
-- -----------------------------------------------------------------------------

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'editor', 'events', 'organizers')
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_staff() from public;
revoke all on function public.is_admin() from public;
grant execute on function public.is_staff() to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- -----------------------------------------------------------------------------
-- Inscription : chaque nouvel utilisateur reçoit le rôle "member" ; sa fiche
-- d'annuaire est créée si le nom est fourni (les invitations staff passent
-- ensuite par un upsert de role dans le back-office).
-- -----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  display_name text;
begin
  insert into public.profiles (id, role)
  values (new.id, 'member')
  on conflict (id) do nothing;

  -- Nom fourni à l'inscription (full_name) ou par un provider OAuth (name),
  -- photo éventuelle du provider (avatar_url / picture).
  display_name := coalesce(
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'name', '')
  );

  if char_length(coalesce(display_name, '')) >= 2 then
    insert into public.members (id, full_name, photo_url)
    values (
      new.id,
      display_name,
      coalesce(
        nullif(new.raw_user_meta_data ->> 'avatar_url', ''),
        nullif(new.raw_user_meta_data ->> 'picture', '')
      )
    )
    on conflict (id) do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Seul le staff peut modifier is_blocked (le membre ne peut pas se débloquer lui-même).
-- La garde ne s'applique qu'aux connexions authentifiées (PostgREST) : les accès
-- serveur (Prisma, rôle postgres) ont auth.uid() = null et sont déjà contrôlés
-- par les gardes applicatives (requireSection / getCurrentStaff).
create or replace function public.guard_member_flags()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_staff() then
    new.is_blocked := old.is_blocked;
  end if;
  return new;
end;
$$;

drop trigger if exists members_guard_flags on public.members;
create trigger members_guard_flags
  before update on public.members
  for each row execute function public.guard_member_flags();

-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------

alter table public.organizers          enable row level security;
alter table public.events              enable row level security;
alter table public.calendar_clicks     enable row level security;
alter table public.registration_clicks enable row level security;
alter table public.profiles            enable row level security;
alter table public.members             enable row level security;

-- organizers : lecture publique, écriture staff
drop policy if exists "organizers_select_public" on public.organizers;
create policy "organizers_select_public" on public.organizers
  for select to anon, authenticated using (true);

drop policy if exists "organizers_insert_staff" on public.organizers;
create policy "organizers_insert_staff" on public.organizers
  for insert to authenticated with check (public.is_staff());

drop policy if exists "organizers_update_staff" on public.organizers;
create policy "organizers_update_staff" on public.organizers
  for update to authenticated using (public.is_staff()) with check (public.is_staff());

drop policy if exists "organizers_delete_staff" on public.organizers;
create policy "organizers_delete_staff" on public.organizers
  for delete to authenticated using (public.is_staff());

-- events : lecture publique des événements publiés, lecture complète et écriture staff
drop policy if exists "events_select_published" on public.events;
create policy "events_select_published" on public.events
  for select to anon, authenticated using (is_published = true or public.is_staff());

drop policy if exists "events_insert_staff" on public.events;
create policy "events_insert_staff" on public.events
  for insert to authenticated with check (public.is_staff());

drop policy if exists "events_update_staff" on public.events;
create policy "events_update_staff" on public.events
  for update to authenticated using (public.is_staff()) with check (public.is_staff());

drop policy if exists "events_delete_staff" on public.events;
create policy "events_delete_staff" on public.events
  for delete to authenticated using (public.is_staff());

-- calendar_clicks : insertion publique (uniquement pour un événement publié), lecture staff
drop policy if exists "calendar_clicks_insert_public" on public.calendar_clicks;
create policy "calendar_clicks_insert_public" on public.calendar_clicks
  for insert to anon, authenticated
  with check (exists (select 1 from public.events e where e.id = event_id and e.is_published));

drop policy if exists "calendar_clicks_select_staff" on public.calendar_clicks;
create policy "calendar_clicks_select_staff" on public.calendar_clicks
  for select to authenticated using (public.is_staff());

-- registration_clicks : insertion publique (uniquement pour un événement publié), lecture staff
drop policy if exists "registration_clicks_insert_public" on public.registration_clicks;
create policy "registration_clicks_insert_public" on public.registration_clicks
  for insert to anon, authenticated
  with check (exists (select 1 from public.events e where e.id = event_id and e.is_published));

drop policy if exists "registration_clicks_select_staff" on public.registration_clicks;
create policy "registration_clicks_select_staff" on public.registration_clicks
  for select to authenticated using (public.is_staff());

-- profiles : chacun lit son profil, l'admin lit et gère tous les profils
drop policy if exists "profiles_select_self_or_admin" on public.profiles;
create policy "profiles_select_self_or_admin" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_insert_admin" on public.profiles;
create policy "profiles_insert_admin" on public.profiles
  for insert to authenticated with check (public.is_admin());

drop policy if exists "profiles_update_admin" on public.profiles;
create policy "profiles_update_admin" on public.profiles
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "profiles_delete_admin" on public.profiles;
create policy "profiles_delete_admin" on public.profiles
  for delete to authenticated using (public.is_admin());

-- members : le public lit les fiches visibles et non bloquées, chacun gère sa fiche, le staff modère
drop policy if exists "members_select_directory" on public.members;
create policy "members_select_directory" on public.members
  for select to anon, authenticated
  using ((is_visible and not is_blocked) or id = auth.uid() or public.is_staff());

drop policy if exists "members_insert_self" on public.members;
create policy "members_insert_self" on public.members
  for insert to authenticated with check (id = auth.uid() and not is_blocked);

drop policy if exists "members_update_self_or_staff" on public.members;
create policy "members_update_self_or_staff" on public.members
  for update to authenticated
  using (id = auth.uid() or public.is_staff())
  with check (id = auth.uid() or public.is_staff());

drop policy if exists "members_delete_staff" on public.members;
create policy "members_delete_staff" on public.members
  for delete to authenticated using (public.is_staff());

-- -----------------------------------------------------------------------------
-- Statistiques : top des événements (security invoker => RLS appliquée)
-- -----------------------------------------------------------------------------

create or replace function public.event_click_stats(limit_count int default 5)
returns table (
  event_id            uuid,
  title               text,
  slug                text,
  start_at            timestamptz,
  calendar_count      bigint,
  registration_count  bigint,
  total               bigint
)
language sql
stable
security invoker
set search_path = public
as $$
  select
    e.id,
    e.title,
    e.slug,
    e.start_at,
    coalesce(c.cnt, 0) as calendar_count,
    coalesce(r.cnt, 0) as registration_count,
    coalesce(c.cnt, 0) + coalesce(r.cnt, 0) as total
  from public.events e
  left join (select cc.event_id, count(*) as cnt from public.calendar_clicks cc group by cc.event_id) c
    on c.event_id = e.id
  left join (select rc.event_id, count(*) as cnt from public.registration_clicks rc group by rc.event_id) r
    on r.event_id = e.id
  order by total desc, e.start_at asc
  limit greatest(limit_count, 1);
$$;

revoke all on function public.event_click_stats(int) from public, anon;
grant execute on function public.event_click_stats(int) to authenticated;

-- -----------------------------------------------------------------------------
-- Storage : bucket "event-images" (lecture publique, écriture staff)
-- -----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'event-images',
  'event-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "event_images_select_public" on storage.objects;
create policy "event_images_select_public" on storage.objects
  for select to anon, authenticated using (bucket_id = 'event-images');

drop policy if exists "event_images_insert_staff" on storage.objects;
create policy "event_images_insert_staff" on storage.objects
  for insert to authenticated with check (bucket_id = 'event-images' and public.is_staff());

drop policy if exists "event_images_update_staff" on storage.objects;
create policy "event_images_update_staff" on storage.objects
  for update to authenticated
  using (bucket_id = 'event-images' and public.is_staff())
  with check (bucket_id = 'event-images' and public.is_staff());

drop policy if exists "event_images_delete_staff" on storage.objects;
create policy "event_images_delete_staff" on storage.objects
  for delete to authenticated using (bucket_id = 'event-images' and public.is_staff());

-- Bucket "member-photos" : lecture publique, chacun écrit dans son dossier /<uid>/
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'member-photos',
  'member-photos',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "member_photos_select_public" on storage.objects;
create policy "member_photos_select_public" on storage.objects
  for select to anon, authenticated using (bucket_id = 'member-photos');

drop policy if exists "member_photos_insert_own" on storage.objects;
create policy "member_photos_insert_own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'member-photos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "member_photos_update_own" on storage.objects;
create policy "member_photos_update_own" on storage.objects
  for update to authenticated
  using (bucket_id = 'member-photos' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_staff()))
  with check (bucket_id = 'member-photos' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_staff()));

drop policy if exists "member_photos_delete_own" on storage.objects;
create policy "member_photos_delete_own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'member-photos' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_staff()));

/* --------------------------------- Newsletter --------------------------------- */

-- Inscriptions à la newsletter : insertion publique, lecture réservée au staff (service_role).
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.newsletter_subscribers enable row level security;

drop policy if exists "newsletter_insert_public" on public.newsletter_subscribers;
create policy "newsletter_insert_public" on public.newsletter_subscribers
  for insert to anon, authenticated with check (true);

-- Enrichissement : nom et entreprise de l'inscrit (utiles pour les communications).
alter table public.newsletter_subscribers
  add column if not exists full_name text,
  add column if not exists company text;

-- Le staff consulte et gère les inscriptions (le public ne lit rien).
drop policy if exists "newsletter_select_staff" on public.newsletter_subscribers;
create policy "newsletter_select_staff" on public.newsletter_subscribers
  for select to authenticated using (public.is_staff());

drop policy if exists "newsletter_delete_staff" on public.newsletter_subscribers;
create policy "newsletter_delete_staff" on public.newsletter_subscribers
  for delete to authenticated using (public.is_staff());

-- Couleur de l'organisateur : distingue les événements dans le calendrier public.
alter table public.organizers
  add column if not exists color text not null default '#1E3A6E';

-- Nouveaux rôles staff à accès limité : events (événements), organizers (organisateurs).
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check check (role in ('admin', 'editor', 'member', 'events', 'organizers'));

-- Contenu éditable du site depuis le back-office (page À propos).
create table if not exists public.site_content (
  key         text primary key,
  value       text not null default '',
  updated_at  timestamptz not null default now()
);

alter table public.site_content enable row level security;

drop policy if exists "site_content_select_public" on public.site_content;
create policy "site_content_select_public" on public.site_content
  for select using (true);

drop policy if exists "site_content_insert_staff" on public.site_content;
create policy "site_content_insert_staff" on public.site_content
  for insert to authenticated with check (public.is_staff());

drop policy if exists "site_content_update_staff" on public.site_content;
create policy "site_content_update_staff" on public.site_content
  for update to authenticated using (public.is_staff()) with check (public.is_staff());

drop policy if exists "site_content_delete_staff" on public.site_content;
create policy "site_content_delete_staff" on public.site_content
  for delete to authenticated using (public.is_staff());
