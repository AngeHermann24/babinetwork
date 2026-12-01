import type { Role } from '@/types';

/** Rôles ayant accès au back-office (admin + éditeur + rôles à accès limité). */
export const STAFF_ROLES: readonly Role[] = ['admin', 'editor', 'events', 'organizers'];

/** Sections du back-office et rôles autorisés pour chacune. */
export type AdminSection =
  | 'dashboard'
  | 'evenements'
  | 'organisateurs'
  | 'membres'
  | 'newsletter'
  | 'contenu'
  | 'utilisateurs';

export const SECTION_ROLES: Record<AdminSection, readonly Role[]> = {
  dashboard: ['admin', 'editor', 'events', 'organizers'],
  evenements: ['admin', 'editor', 'events'],
  organisateurs: ['admin', 'editor', 'organizers'],
  membres: ['admin', 'editor'],
  newsletter: ['admin', 'editor'],
  contenu: ['admin', 'editor'],
  utilisateurs: ['admin'],
};

export const canAccess = (role: Role, section: AdminSection) => SECTION_ROLES[section].includes(role);

/** Première section accessible au rôle (page d'atterrissage du back-office). */
export const firstAccessibleSection = (role: Role): AdminSection | null =>
  (Object.keys(SECTION_ROLES) as AdminSection[]).find((section) => canAccess(role, section)) ?? null;

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Administrateur',
  editor: 'Éditeur',
  member: 'Membre',
  events: 'Gestionnaire événements',
  organizers: 'Gestionnaire organisateurs',
};
