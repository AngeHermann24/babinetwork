# Babi network – L’agenda networking

Agenda public mobile-first des événements networking d’Abidjan (ajout en un clic à Google Agenda, Calendrier Apple et Outlook) et back-office sécurisé pour les gérer.

- **Stack** : Next.js 14 (App Router) · TypeScript · Tailwind CSS · Supabase (PostgreSQL, Auth, Storage) · Framer Motion · date-fns (fr) · zod + react-hook-form · recharts · lucide-react
- **Public** : `/` (agenda), `/evenements/[slug]` (détail + partage + Open Graph), `/api/events/[id]/ics` (fichier iCalendar), `sitemap.xml`, `robots.txt`
- **Back-office** : `/admin` (statistiques), `/admin/evenements`, `/admin/organisateurs`, `/admin/utilisateurs` (admin uniquement), `/admin/login`

---

## 1. Créer le projet Supabase

1. Créez un projet sur [supabase.com](https://supabase.com) (région conseillée : `eu-west` / Europe, la plus proche d’Abidjan).
2. Dans **Project Settings → API**, récupérez :
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - clé `anon` `public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - clé `service_role` → `SUPABASE_SERVICE_ROLE_KEY` (**secrète**, jamais côté client)

## 2. Exécuter le schéma

Dans **SQL Editor → New query** :

1. Collez et exécutez `supabase/schema.sql` : tables, index, RLS, fonctions `is_staff()` / `is_admin()` / `event_click_stats()`, bucket Storage `event-images` et ses politiques. Le script est ré-exécutable.
2. (Optionnel) Exécutez `supabase/seed.sql` : 4 organisateurs et 4 événements publiés, datés à partir du prochain jeudi (dont « Conférence Business & Innovation », Hôtel Sofitel Abidjan Cocody, 18h00–21h00, organisé par la CGECI).

Résumé de la sécurité (RLS activée partout) :

| Table / ressource       | Public (anon)                              | Admin / éditeur      |
| ----------------------- | ------------------------------------------ | -------------------- |
| `events`                | lecture des événements publiés             | lecture + écriture   |
| `organizers`            | lecture                                    | lecture + écriture   |
| `calendar_clicks`       | insertion (événement publié uniquement)    | lecture              |
| `registration_clicks`   | insertion (événement publié uniquement)    | lecture              |
| `profiles`              | —                                          | son profil (éditeur) / tous (admin) |
| Storage `event-images`  | lecture                                    | upload / suppression |

## 3. Créer le premier compte admin

1. **Authentication → Users → Add user → Create new user** : saisissez l’e-mail et le mot de passe, cochez **Auto Confirm User**.
2. Dans **SQL Editor**, donnez-lui le rôle admin :

   ```sql
   insert into public.profiles (id, role)
   select id, 'admin' from auth.users where email = 'vous@exemple.com'
   on conflict (id) do update set role = 'admin';
   ```

3. Connectez-vous sur `/admin/login`. Les comptes suivants s’invitent depuis **Utilisateurs** dans le back-office.

> Un compte Supabase sans ligne dans `profiles` n’a **aucun** accès au back-office (il est déconnecté et redirigé).

### Invitations (e-mail)

- **Authentication → URL Configuration** : renseignez `Site URL` (ex. `https://babi-network.com`) et ajoutez dans **Redirect URLs** : `https://babi-network.com/admin/definir-mot-de-passe` (et `http://localhost:3000/admin/definir-mot-de-passe` en local).
- L’invité reçoit un e-mail, clique sur le lien, choisit son mot de passe sur `/admin/definir-mot-de-passe`.
- En production, configurez un SMTP (**Project Settings → Authentication → SMTP**) : le service d’e-mail intégré de Supabase est fortement limité.

## 4. Variables d’environnement

Copiez `.env.example` en `.env.local` et complétez :

| Variable                          | Rôle                                                                 |
| --------------------------------- | -------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`        | URL du projet Supabase                                               |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`   | Clé publique anon                                                    |
| `SUPABASE_SERVICE_ROLE_KEY`       | Clé serveur : invitations et liste des comptes (page Utilisateurs)   |
| `NEXT_PUBLIC_SITE_URL`            | URL publique sans `/` final : SEO, liens dans les agendas, invitations |
| `DATABASE_URL`                    | Connexion PostgreSQL **poolée** (port 6543) pour Prisma — requêtes de l'app |
| `DIRECT_URL`                      | Connexion PostgreSQL **directe** (port 5432) — `prisma db pull` / migrations |

Les chaînes `DATABASE_URL` / `DIRECT_URL` se trouvent dans Supabase → **Project Settings → Database → Connection string** (modes « Transaction » et « Session »). Sans `DATABASE_URL`, le site bascule en données de démonstration.

Supabase reste utilisé pour l'**authentification** (sessions, OAuth, invitations) et le **stockage** des images ; Prisma gère toutes les requêtes sur les tables (`prisma/schema.prisma`).

## 5. Lancer en local

```bash
npm install
cp .env.example .env.local   # puis complétez les valeurs
npm run dev                  # http://localhost:3000
```

Sans variables Supabase, `npm run dev` affiche des **données de démonstration** pour prévisualiser le site public (jamais en production).

Vérifications :

```bash
npm run typecheck
npm run lint
npm run build
```

## 6. Déployer sur Vercel

1. Poussez le dépôt sur GitHub/GitLab puis **Add New → Project** sur [vercel.com](https://vercel.com) (framework détecté : Next.js).
2. Ajoutez les 4 variables d’environnement (Production + Preview). `NEXT_PUBLIC_SITE_URL` = votre domaine final.
3. Déployez, puis mettez à jour **Site URL** et **Redirect URLs** dans Supabase avec le domaine Vercel / personnalisé.

## Fonctionnement

### Ajout à l’agenda (`src/lib/calendar.ts`)

Abidjan est en UTC+0 toute l’année : les horaires saisis dans le back-office (heure d’Abidjan) sont stockés tels quels en UTC.

- **Google Agenda** : `calendar.google.com/calendar/render?action=TEMPLATE&text=…&dates=YYYYMMDDTHHmmssZ/YYYYMMDDTHHmmssZ&details=…&location=…`
- **Outlook** : `outlook.live.com/calendar/0/deeplink/compose?…&startdt=…&enddt=…` — Outlook attend de l’ISO 8601 étendu (`2026-11-26T18:00:00Z`), le format compact n’y est pas reconnu.
- **Apple** : `GET /api/events/[id]/ics` renvoie un `.ics` RFC 5545 (UID, DTSTAMP, DTSTART, DTEND, SUMMARY, DESCRIPTION, LOCATION, URL, rappel `VALARM` 1 h avant, lignes pliées à 75 octets). Sur iPhone, Safari propose directement l’ajout au Calendrier.
- Chaque choix enregistre une ligne dans `calendar_clicks` via `POST /api/track` (`sendBeacon`), puis affiche le toast « Événement ajouté ». Le bouton « S’inscrire à l’événement » enregistre un clic dans `registration_clicks`.

### Rendu et cache

- Pages publiques en Server Components, statiques avec ISR (`revalidate = 300` pour faire disparaître les événements terminés) **et** revalidation à la demande (`revalidatePath`) à chaque création / modification / publication / suppression dans le back-office.
- Sur mobile, le site public reprend fidèlement la maquette ; sur ordinateur, il devient une vraie page (barre de navigation, en-tête en bannière, cartes en grille, fenêtre d’ajout centrée, pied de page) dans la même identité visuelle.

### Structure

```
supabase/schema.sql, seed.sql
src/app/(public)/            accueil, détail, loading, error
src/app/admin/               login, définir-mot-de-passe, (dashboard)/… + server actions
src/app/api/                 events/[id]/ics, track
src/components/              Header, EventCard, DateBadge, AddToCalendarSheet, Toast, PhoneFrame…
src/components/admin/        EventForm, StatsCards, Charts, AdminShell
src/lib/                     calendar, dates, validation (zod), events, auth, supabase/*
src/middleware.ts            protection de /admin (session + rôle)
```

### Personnalisation

- Visuel d’en-tête : `public/images/abidjan-skyline.svg` (illustration vectorielle). Pour une photo, déposez par exemple `public/images/abidjan-skyline.jpg` et changez `src` dans `src/components/Header.tsx`.
- Nom d’organisateur : il est affiché tel quel après « Organisé par » ; saisissez l’article si besoin (ex. « la CGECI »).
