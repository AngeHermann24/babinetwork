'use server';

import { revalidatePath } from 'next/cache';
import { FORBIDDEN_ADMIN, UNAUTHORIZED, getCurrentStaff, type StaffSession } from '@/lib/auth';
import { SITE_URL } from '@/lib/env';
import { getPrisma } from '@/lib/prisma';
import { dbErrorMessage } from '@/lib/revalidate';
import { createAdminClient } from '@/lib/supabase/admin';
import { fieldErrorsFrom, inviteSchema, roleSchema, uuidSchema } from '@/lib/validation';
import type { ActionResult, Role } from '@/types';

type AdminGuard = { error: { ok: false; error: string } } | { staff: StaffSession };

async function requireAdminAction(): Promise<AdminGuard> {
  const staff = await getCurrentStaff();
  if (!staff) return { error: UNAUTHORIZED };
  if (staff.role !== 'admin') return { error: FORBIDDEN_ADMIN };
  return { staff };
}

const NO_SERVICE_KEY = {
  ok: false as const,
  error: 'SUPABASE_SERVICE_ROLE_KEY manquante côté serveur : impossible de gérer les comptes.',
};

export async function inviteUser(input: { email: string; role: Role }): Promise<ActionResult> {
  const guard = await requireAdminAction();
  if ('error' in guard) return guard.error;

  const parsed = inviteSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: 'Veuillez corriger les champs en erreur.', fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  const admin = createAdminClient();
  if (!admin) return NO_SERVICE_KEY;

  const { data, error } = await admin.auth.admin.inviteUserByEmail(parsed.data.email, {
    redirectTo: `${SITE_URL}/admin/definir-mot-de-passe`,
  });

  if (error || !data.user) {
    const alreadyExists = /already|registered|exists/i.test(error?.message ?? '');
    return {
      ok: false,
      error: alreadyExists
        ? 'Un compte existe déjà avec cette adresse : modifiez son rôle dans la liste.'
        : `Invitation impossible : ${error?.message ?? 'erreur inconnue'}`,
      fieldErrors: alreadyExists ? { email: 'Adresse déjà utilisée' } : undefined,
    };
  }

  const prisma = getPrisma();
  if (!prisma) return { ok: false, error: 'Base de données non configurée (DATABASE_URL).' };
  try {
    await prisma.profile.upsert({
      where: { id: data.user.id },
      create: { id: data.user.id, role: parsed.data.role },
      update: { role: parsed.data.role },
    });
  } catch (error) {
    return { ok: false, error: dbErrorMessage(error as { code?: string; message: string }) };
  }

  revalidatePath('/admin/utilisateurs');
  return { ok: true };
}

export async function updateUserRole(userId: string, role: Role): Promise<ActionResult> {
  const guard = await requireAdminAction();
  if ('error' in guard) return guard.error;
  if (!uuidSchema.safeParse(userId).success || !roleSchema.safeParse(role).success) {
    return { ok: false, error: 'Données invalides.' };
  }
  if (userId === guard.staff.user.id) {
    return { ok: false, error: 'Vous ne pouvez pas modifier votre propre rôle.' };
  }

  const prisma = getPrisma();
  if (!prisma) return { ok: false, error: 'Base de données non configurée (DATABASE_URL).' };
  try {
    await prisma.profile.upsert({ where: { id: userId }, create: { id: userId, role }, update: { role } });
  } catch (error) {
    return { ok: false, error: dbErrorMessage(error as { code?: string; message: string }) };
  }

  revalidatePath('/admin/utilisateurs');
  return { ok: true };
}

export async function revokeAccess(userId: string): Promise<ActionResult> {
  const guard = await requireAdminAction();
  if ('error' in guard) return guard.error;
  if (!uuidSchema.safeParse(userId).success) return { ok: false, error: 'Identifiant invalide.' };
  if (userId === guard.staff.user.id) {
    return { ok: false, error: 'Vous ne pouvez pas retirer votre propre accès.' };
  }

  const prisma = getPrisma();
  if (!prisma) return { ok: false, error: 'Base de données non configurée (DATABASE_URL).' };
  try {
    await prisma.profile.delete({ where: { id: userId } });
  } catch (error) {
    return { ok: false, error: dbErrorMessage(error as { code?: string; message: string }) };
  }

  revalidatePath('/admin/utilisateurs');
  return { ok: true };
}
