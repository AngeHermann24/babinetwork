'use server';

import { UNAUTHORIZED, getCurrentStaff } from '@/lib/auth';
import { MEMBER_BUCKET } from '@/lib/env';
import { dbErrorMessage, revalidatePublicPages } from '@/lib/revalidate';
import { storagePathFromUrl } from '@/lib/utils';
import { uuidSchema } from '@/lib/validation';
import type { ActionResult } from '@/types';

export async function setMemberBlocked(id: string, blocked: boolean): Promise<ActionResult> {
  const staff = await getCurrentStaff();
  if (!staff) return UNAUTHORIZED;
  if (!uuidSchema.safeParse(id).success) return { ok: false, error: 'Identifiant invalide.' };

  const { error } = await staff.supabase.from('members').update({ is_blocked: blocked }).eq('id', id);
  if (error) return { ok: false, error: dbErrorMessage(error) };

  revalidatePublicPages();
  return { ok: true };
}

/** Retire la fiche de l'annuaire (le compte membre reste actif : il peut recréer sa fiche). */
export async function deleteMember(id: string): Promise<ActionResult> {
  const staff = await getCurrentStaff();
  if (!staff) return UNAUTHORIZED;
  if (!uuidSchema.safeParse(id).success) return { ok: false, error: 'Identifiant invalide.' };

  const { data, error } = await staff.supabase.from('members').delete().eq('id', id).select('photo_url').single();
  if (error) return { ok: false, error: dbErrorMessage(error) };

  const path = storagePathFromUrl(data.photo_url, MEMBER_BUCKET);
  if (path) await staff.supabase.storage.from(MEMBER_BUCKET).remove([path]);

  revalidatePublicPages();
  return { ok: true };
}
