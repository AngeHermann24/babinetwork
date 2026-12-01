'use server';

import type { PrismaClient } from '@prisma/client';
import { STORAGE_BUCKET } from '@/lib/env';
import { UNAUTHORIZED, getSectionStaff } from '@/lib/auth';
import { getPrisma } from '@/lib/prisma';
import { dbErrorMessage, revalidatePublicPages } from '@/lib/revalidate';
import { storagePathFromUrl } from '@/lib/utils';
import { eventFormSchema, fieldErrorsFrom, toEventPayload, uuidSchema, type EventFormValues } from '@/lib/validation';
import type { ActionResult } from '@/types';

type SavedEvent = { id: string; slug: string };

export async function saveEvent(id: string | null, input: EventFormValues): Promise<ActionResult<SavedEvent>> {
  const staff = await getSectionStaff('evenements');
  const prisma = getPrisma();
  if (!staff || !prisma) return UNAUTHORIZED;
  if (id && !uuidSchema.safeParse(id).success) return { ok: false, error: 'Identifiant invalide.' };

  const parsed = eventFormSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: 'Veuillez corriger les champs en erreur.', fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  const payload = toEventPayload(parsed.data);

  let previousSlug: string | undefined;
  if (id) {
    const previous = await prisma.event.findUnique({ where: { id }, select: { slug: true } });
    if (!previous) return { ok: false, error: 'Événement introuvable.' };
    previousSlug = previous.slug;
  }

  let data: SavedEvent;
  try {
    data = id
      ? await prisma.event.update({ where: { id }, data: payload, select: { id: true, slug: true } })
      : await prisma.event.create({ data: payload, select: { id: true, slug: true } });
  } catch (error) {
    const err = error as { code?: string; message: string };
    if (err.code === 'P2002') {
      return {
        ok: false,
        error: 'Ce slug est déjà utilisé.',
        fieldErrors: { slug: 'Ce slug est déjà utilisé par un autre événement' },
      };
    }
    return { ok: false, error: dbErrorMessage(err) };
  }

  revalidatePublicPages(data.slug, previousSlug);
  return { ok: true, data };
}

export async function setEventPublished(id: string, published: boolean): Promise<ActionResult> {
  const staff = await getSectionStaff('evenements');
  const prisma = getPrisma();
  if (!staff || !prisma) return UNAUTHORIZED;
  if (!uuidSchema.safeParse(id).success) return { ok: false, error: 'Identifiant invalide.' };

  const data = await prisma.event
    .update({ where: { id }, data: { is_published: published }, select: { slug: true } })
    .catch((error) => ({ error: error as { code?: string; message: string } }));
  if ('error' in data) return { ok: false, error: dbErrorMessage(data.error) };

  revalidatePublicPages(data.slug);
  return { ok: true };
}

async function uniqueSlug(prisma: PrismaClient, base: string) {
  const root = `${base.replace(/-copie(-\d+)?$/, '')}-copie`.slice(0, 92);
  const rows = await prisma.event.findMany({ where: { slug: { startsWith: root } }, select: { slug: true } });
  const taken = new Set(rows.map((row) => row.slug));
  if (!taken.has(root)) return root;
  let n = 2;
  while (taken.has(`${root}-${n}`)) n += 1;
  return `${root}-${n}`;
}

export async function duplicateEvent(id: string): Promise<ActionResult<SavedEvent>> {
  const staff = await getSectionStaff('evenements');
  const prisma = getPrisma();
  if (!staff || !prisma) return UNAUTHORIZED;
  if (!uuidSchema.safeParse(id).success) return { ok: false, error: 'Identifiant invalide.' };

  const source = await prisma.event.findUnique({ where: { id } });
  if (!source) return { ok: false, error: 'Événement introuvable.' };

  const { id: _id, created_at: _createdAt, updated_at: _updatedAt, ...rest } = source;
  void [_id, _createdAt, _updatedAt];

  let data: SavedEvent;
  try {
    data = await prisma.event.create({
      data: {
        ...rest,
        title: `${source.title} (copie)`.slice(0, 160),
        slug: await uniqueSlug(prisma, source.slug),
        is_published: false,
        is_featured: false,
      },
      select: { id: true, slug: true },
    });
  } catch (error) {
    return { ok: false, error: dbErrorMessage(error as { code?: string; message: string }) };
  }

  revalidatePublicPages();
  return { ok: true, data };
}

export async function deleteEvent(id: string): Promise<ActionResult> {
  const staff = await getSectionStaff('evenements');
  const prisma = getPrisma();
  if (!staff || !prisma) return UNAUTHORIZED;
  if (!uuidSchema.safeParse(id).success) return { ok: false, error: 'Identifiant invalide.' };

  const data = await prisma.event
    .delete({ where: { id }, select: { slug: true, cover_image_url: true } })
    .catch((error) => ({ error: error as { code?: string; message: string } }));
  if ('error' in data) return { ok: false, error: dbErrorMessage(data.error) };

  // Supprime l'image de couverture si plus aucun événement ne l'utilise (les copies la partagent).
  const path = storagePathFromUrl(data.cover_image_url);
  if (path) {
    const count = await prisma.event.count({ where: { cover_image_url: data.cover_image_url } });
    if (!count) await staff.supabase.storage.from(STORAGE_BUCKET).remove([path]);
  }

  revalidatePublicPages(data.slug);
  return { ok: true };
}
