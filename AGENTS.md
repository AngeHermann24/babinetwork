# AGENTS.md

## Commandes
- `npm run dev` — serveur local (http://localhost:3000). Sans `DATABASE_URL` : données de démo (`src/lib/demo-events.ts`, `src/lib/demo-members.ts`), y compris en production.
- `npm run typecheck` — `tsc --noEmit`
- `npm run lint` — ESLint (`next/core-web-vitals`)
- `npm run build` — `prisma generate` + build de production

## Conventions
- Textes UI 100 % en français, apostrophes typographiques (’) dans les libellés visibles.
- Dates : toujours via `src/lib/dates.ts` (Abidjan = UTC+0, `toAbidjan()` neutralise le fuseau du runtime).
- Validation partagée client/serveur : `src/lib/validation.ts` (zod). Server actions : renvoient `ActionResult` (`src/types`), vérifient `getCurrentStaff()` puis appellent `revalidatePublicPages()`.
- **Prisma = couche données** : `src/lib/prisma.ts` (singleton `getPrisma()`, renvoie `null` sans `DATABASE_URL` ; `toIsoRow()` convertit les `Date` en chaînes ISO pour les types métier). Schéma : `prisma/schema.prisma` (miroir des tables). Erreurs : `dbErrorMessage()` mappe les codes Postgres (23505…) et Prisma (P2002…).
- Supabase reste pour **Auth + Storage** : `server.ts` (session), `client.ts` (navigateur : login, upload), `admin.ts` (service_role, invitations). Le check `profiles` du middleware reste en Supabase (Prisma ne tourne pas en runtime Edge).
- Le site public est rendu dans `PublicShell` : mobile plein écran (identique à la maquette), version ordinateur propre à partir de `md` (barre de navigation, en-tête en bannière, cartes en grille, modale centrée, pied de page). Bottom sheet et toasts n'utilisent pas de portal vers `body`.
- Toute modification du schéma passe par `supabase/schema.sql` (idempotent : `if not exists`, `drop policy if exists`) puis mettre à jour `prisma/schema.prisma` (ou `npx prisma db pull` avec `DIRECT_URL`).
