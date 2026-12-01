'use server';

import { UNAUTHORIZED, getSectionStaff } from '@/lib/auth';
import { STORAGE_BUCKET } from '@/lib/env';
import { getPrisma, toIsoRow } from '@/lib/prisma';
import { dbErrorMessage, revalidatePublicPages } from '@/lib/revalidate';
import { storagePathFromUrl } from '@/lib/utils';
import { fieldErrorsFrom, organizerSchema, uuidSchema, type OrganizerFormValues } from '@/lib/validation';
import type { ActionResult, Organizer } from '@/types';

export async function saveOrganizer(id: string | null, input: OrganizerFormValues): Promise<ActionResult<Organizer>> {
  const staff = await getSectionStaff('organisateurs');
  const prisma = getPrisma();
  if (!staff || !prisma) return UNAUTHORIZED;
  if (id && !uuidSchema.safeParse(id).success) return { ok: false, error: 'Identifiant invalide.' };

  const parsed = organizerSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: 'Veuillez corriger les champs en erreur.', fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  const payload = { name: parsed.data.name, logo_url: parsed.data.logo_url || null, color: parsed.data.color };
  const data = await (id
    ? prisma.organizer.update({ where: { id }, data: payload })
    : prisma.organizer.create({ data: payload })
  ).catch((error: { code?: string; message: string }) => ({ error }));

  if ('error' in data) return { ok: false, error: dbErrorMessage(data.error) };

  // Le nom de l'organisateur apparaît sur les cartes publiques.
  if (id) revalidatePublicPages();
  return { ok: true, data: toIsoRow(data) as Organizer };
}

export async function deleteOrganizer(id: string): Promise<ActionResult> {
  const staff = await getSectionStaff('organisateurs');
  const prisma = getPrisma();
  if (!staff || !prisma) return UNAUTHORIZED;
  if (!uuidSchema.safeParse(id).success) return { ok: false, error: 'Identifiant invalide.' };

  const data = await prisma.organizer
    .delete({ where: { id }, select: { logo_url: true } })
    .catch((error: { code?: string; message: string }) => ({ error }));
  if ('error' in data) return { ok: false, error: dbErrorMessage(data.error) };

  const path = storagePathFromUrl(data.logo_url);
  if (path) await staff.supabase.storage.from(STORAGE_BUCKET).remove([path]);

  revalidatePublicPages();
  return { ok: true };
}
