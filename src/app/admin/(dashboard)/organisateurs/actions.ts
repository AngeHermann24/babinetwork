'use server';

import { UNAUTHORIZED, getCurrentStaff } from '@/lib/auth';
import { STORAGE_BUCKET } from '@/lib/env';
import { dbErrorMessage, revalidatePublicPages } from '@/lib/revalidate';
import { storagePathFromUrl } from '@/lib/utils';
import { fieldErrorsFrom, organizerSchema, uuidSchema, type OrganizerFormValues } from '@/lib/validation';
import type { ActionResult, Organizer } from '@/types';

export async function saveOrganizer(id: string | null, input: OrganizerFormValues): Promise<ActionResult<Organizer>> {
  const staff = await getCurrentStaff();
  if (!staff) return UNAUTHORIZED;
  if (id && !uuidSchema.safeParse(id).success) return { ok: false, error: 'Identifiant invalide.' };

  const parsed = organizerSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: 'Veuillez corriger les champs en erreur.', fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  const payload = { name: parsed.data.name, logo_url: parsed.data.logo_url || null };
  const { data, error } = id
    ? await staff.supabase.from('organizers').update(payload).eq('id', id).select('*').single()
    : await staff.supabase.from('organizers').insert(payload).select('*').single();

  if (error) return { ok: false, error: dbErrorMessage(error) };

  // Le nom de l'organisateur apparaît sur les cartes publiques.
  if (id) revalidatePublicPages();
  return { ok: true, data: data as Organizer };
}

export async function deleteOrganizer(id: string): Promise<ActionResult> {
  const staff = await getCurrentStaff();
  if (!staff) return UNAUTHORIZED;
  if (!uuidSchema.safeParse(id).success) return { ok: false, error: 'Identifiant invalide.' };

  const { data, error } = await staff.supabase.from('organizers').delete().eq('id', id).select('logo_url').single();
  if (error) return { ok: false, error: dbErrorMessage(error) };

  const path = storagePathFromUrl(data.logo_url);
  if (path) await staff.supabase.storage.from(STORAGE_BUCKET).remove([path]);

  revalidatePublicPages();
  return { ok: true };
}
