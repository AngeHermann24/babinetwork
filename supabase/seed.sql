-- =============================================================================
-- Babi network – données d'exemple (4 événements à venir)
-- À exécuter APRÈS schema.sql. Les dates sont calculées par rapport à
-- aujourd'hui : elles sont donc toujours dans le futur au moment de l'exécution.
-- Heures exprimées en UTC = heure d'Abidjan (GMT+0, pas d'heure d'été).
-- =============================================================================

insert into public.organizers (id, name) values
  ('a1b2c3d4-0001-4000-8000-000000000001', 'la CGECI'),
  ('a1b2c3d4-0002-4000-8000-000000000002', 'Babi network'),
  ('a1b2c3d4-0003-4000-8000-000000000003', 'le Réseau des Femmes Leaders'),
  ('a1b2c3d4-0004-4000-8000-000000000004', 'Ivoire Tech Hub')
on conflict (id) do nothing;

with base as (
  -- Prochain jeudi (entre J+1 et J+7)
  select (current_date + (((4 - extract(isodow from current_date)::int + 6) % 7) + 1))::timestamp as next_thursday
)
insert into public.events (
  title, slug, description, start_at, end_at, location_name, location_address, city,
  organizer_id, registration_url, category, is_published, is_featured
)
select * from (
  select
    'Conférence Business & Innovation',
    'conference-business-innovation',
    'Regards d’experts, retours d’expérience et networking.',
    (next_thursday + interval '18 hours') at time zone 'UTC',
    (next_thursday + interval '21 hours') at time zone 'UTC',
    'Hôtel Sofitel Abidjan Cocody',
    'Boulevard Hassan II, Cocody',
    'Abidjan',
    'a1b2c3d4-0001-4000-8000-000000000001'::uuid,
    'https://example.com/inscription/conference-business-innovation',
    'Conférence',
    true,
    true
  from base
  union all
  select
    'Afterwork des Entrepreneurs',
    'afterwork-des-entrepreneurs',
    'Une soirée conviviale pour rencontrer porteurs de projets, investisseurs et dirigeants de PME.',
    (next_thursday + interval '8 days 18 hours 30 minutes') at time zone 'UTC',
    (next_thursday + interval '8 days 21 hours 30 minutes') at time zone 'UTC',
    'Pullman Abidjan Plateau',
    'Avenue Abdoulaye Fadiga, Plateau',
    'Abidjan',
    'a1b2c3d4-0002-4000-8000-000000000002'::uuid,
    'https://example.com/inscription/afterwork-des-entrepreneurs',
    'Afterwork',
    true,
    false
  from base
  union all
  select
    'Petit-déjeuner Femmes Leaders',
    'petit-dejeuner-femmes-leaders',
    'Témoignages inspirants et échanges entre femmes dirigeantes, entrepreneures et cadres.',
    (next_thursday + interval '15 days 8 hours') at time zone 'UTC',
    (next_thursday + interval '15 days 10 hours 30 minutes') at time zone 'UTC',
    'Radisson Blu Abidjan Airport',
    'Route de l''Aéroport, Port-Bouët',
    'Abidjan',
    'a1b2c3d4-0003-4000-8000-000000000003'::uuid,
    'https://example.com/inscription/petit-dejeuner-femmes-leaders',
    'Petit-déjeuner',
    true,
    false
  from base
  union all
  select
    'Forum Tech & Startups',
    'forum-tech-startups',
    'Pitchs, ateliers et rencontres avec l''écosystème tech ivoirien : startups, incubateurs et investisseurs.',
    (next_thursday + interval '23 days 9 hours') at time zone 'UTC',
    (next_thursday + interval '23 days 17 hours') at time zone 'UTC',
    'Palais de la Culture',
    'Boulevard de Marseille, Treichville',
    'Abidjan',
    'a1b2c3d4-0004-4000-8000-000000000004'::uuid,
    'https://example.com/inscription/forum-tech-startups',
    'Forum',
    true,
    true
  from base
) as seed_events
on conflict (slug) do nothing;
