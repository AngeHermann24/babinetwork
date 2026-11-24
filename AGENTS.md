# AGENTS.md

## Commandes
- `npm run dev` — serveur local (http://localhost:3000). Sans env Supabase : données de démo (`src/lib/demo-events.ts`), dev uniquement.
- `npm run typecheck` — `tsc --noEmit`
- `npm run lint` — ESLint (`next/core-web-vitals`)
- `npm run build` — build de production (passe sans variables Supabase : listes vides)

## Conventions
- Textes UI 100 % en français, apostrophes typographiques (’) dans les libellés visibles.
- Dates : toujours via `src/lib/dates.ts` (Abidjan = UTC+0, `toAbidjan()` neutralise le fuseau du runtime).
- Validation partagée client/serveur : `src/lib/validation.ts` (zod). Server actions : renvoient `ActionResult` (`src/types`), vérifient `getCurrentStaff()` puis appellent `revalidatePublicPages()`.
- Supabase : `lib/supabase/public.ts` (anon sans cookies, pages publiques ISR), `server.ts` (session, back-office), `client.ts` (navigateur : login, upload Storage), `admin.ts` (service_role, invitations uniquement).
- Le site public est rendu dans `PublicShell` : mobile plein écran (identique à la maquette), version ordinateur propre à partir de `md` (barre de navigation, en-tête en bannière, cartes en grille, modale centrée, pied de page). Bottom sheet et toasts n'utilisent pas de portal vers `body`.
- Toute modification du schéma passe par `supabase/schema.sql` (idempotent : `if not exists`, `drop policy if exists`).
