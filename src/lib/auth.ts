import 'server-only';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { hasSupabaseEnv } from '@/lib/env';
import { getPrisma } from '@/lib/prisma';
import { STAFF_ROLES, canAccess, type AdminSection } from '@/lib/roles';
import { createClient } from '@/lib/supabase/server';
import type { Role } from '@/types';

export interface StaffSession {
  supabase: SupabaseClient;
  user: User;
  role: Role;
}

/** Utilisateur connecté avec un rôle admin/éditeur, sinon null. Mis en cache par requête. */
export const getCurrentStaff = cache(async (): Promise<StaffSession | null> => {
  if (!hasSupabaseEnv()) return null;
  const prisma = getPrisma();
  if (!prisma) return null;
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const profile = await prisma.profile
    .findUnique({ where: { id: user.id }, select: { role: true } })
    .catch(() => null);
  const role = profile?.role as Role | undefined;
  if (!role || !STAFF_ROLES.includes(role)) return null;

  return { supabase, user, role };
});

export async function requireStaff(): Promise<StaffSession> {
  const staff = await getCurrentStaff();
  if (!staff) redirect('/admin/login');
  return staff;
}

/** Staff connecté ET autorisé sur la section demandée (rôles à accès limité inclus). */
export async function requireSection(section: AdminSection): Promise<StaffSession> {
  const staff = await requireStaff();
  if (!canAccess(staff.role, section)) redirect('/admin?error=forbidden');
  return staff;
}

/** Garde pour les server actions : staff autorisé sur la section, sinon null. */
export async function getSectionStaff(section: AdminSection): Promise<StaffSession | null> {
  const staff = await getCurrentStaff();
  return staff && canAccess(staff.role, section) ? staff : null;
}

export interface UserSession {
  supabase: SupabaseClient;
  user: User;
}

/** Utilisateur connecté, quel que soit son rôle (espace membre). Mis en cache par requête. */
export const getCurrentUser = cache(async (): Promise<UserSession | null> => {
  if (!hasSupabaseEnv()) return null;
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  return { supabase, user };
});

export async function requireUser(): Promise<UserSession> {
  const session = await getCurrentUser();
  if (!session) redirect('/connexion?next=/espace');
  return session;
}

export async function requireAdmin(): Promise<StaffSession> {
  const staff = await requireStaff();
  if (staff.role !== 'admin') redirect('/admin?error=admin-only');
  return staff;
}

export const UNAUTHORIZED = { ok: false as const, error: 'Session expirée ou droits insuffisants. Reconnectez-vous.' };
export const FORBIDDEN_ADMIN = { ok: false as const, error: 'Action réservée aux administrateurs.' };
