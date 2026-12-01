'use server';

import { UNAUTHORIZED, getSectionStaff } from '@/lib/auth';
import { MEMBER_BUCKET } from '@/lib/env';
import { getPrisma } from '@/lib/prisma';
import { dbErrorMessage, revalidatePublicPages } from '@/lib/revalidate';
import { storagePathFromUrl } from '@/lib/utils';
import { uuidSchema } from '@/lib/validation';
import type { ActionResult } from '@/types';

export async function setMemberBlocked(id: string, blocked: boolean): Promise<ActionResult> {
  const staff = await getSectionStaff('membres');
  const prisma = getPrisma();
  if (!staff || !prisma) return UNAUTHORIZED;
  if (!uuidSchema.safeParse(id).success) return { ok: false, error: 'Identifiant invalide.' };

  try {
    await prisma.member.update({ where: { id }, data: { is_blocked: blocked } });
  } catch (error) {
    return { ok: false, error: dbErrorMessage(error as { code?: string; message: string }) };
  }

  revalidatePublicPages();
  return { ok: true };
}

/** Retire la fiche de l'annuaire (le compte membre reste actif : il peut recréer sa fiche). */
export async function deleteMember(id: string): Promise<ActionResult> {
  const staff = await getSectionStaff('membres');
  const prisma = getPrisma();
  if (!staff || !prisma) return UNAUTHORIZED;
  if (!uuidSchema.safeParse(id).success) return { ok: false, error: 'Identifiant invalide.' };

  const data = await prisma.member
    .delete({ where: { id }, select: { photo_url: true } })
    .catch((error) => ({ error: error as { code?: string; message: string } }));
  if ('error' in data) return { ok: false, error: dbErrorMessage(data.error) };

  const path = storagePathFromUrl(data.photo_url, MEMBER_BUCKET);
  if (path) await staff.supabase.storage.from(MEMBER_BUCKET).remove([path]);

  revalidatePublicPages();
  return { ok: true };
}
