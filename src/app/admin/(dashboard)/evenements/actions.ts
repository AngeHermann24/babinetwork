'use server';

import type { SupabaseClient } from '@supabase/supabase-js';
import { STORAGE_BUCKET } from '@/lib/env';
import { UNAUTHORIZED, getCurrentStaff } from '@/lib/auth';
import { dbErrorMessage, revalidatePublicPages } from '@/lib/revalidate';
import { storagePathFromUrl } from '@/lib/utils';
import { eventFormSchema, fieldErrorsFrom, toEventPayload, uuidSchema, type EventFormValues } from '@/lib/validation';
import type { ActionResult } from '@/types';

type SavedEvent = { id: string; slug: string };

export async function saveEvent(id: string | null, input: EventFormValues): Promise<ActionResult<SavedEvent>> {
  const staff = await getCurrentStaff();
  if (!staff) return UNAUTHORIZED;
  if (id && !uuidSchema.safeParse(id).success) return { ok: false, error: 'Identifiant invalide.' };

  const parsed = eventFormSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: 'Veuillez corriger les champs en erreur.', fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  const { supabase } = staff;
  const payload = toEventPayload(parsed.data);

  let previousSlug: string | undefined;
  if (id) {
    const { data: previous } = await supabase.from('events').select('slug').eq('id', id).maybeSingle();
    if (!previous) return { ok: false, error: 'Événement introuvable.' };
    previousSlug = previous.slug;
  }

  const { data, error } = id
    ? await supabase.from('events').update(payload).eq('id', id).select('id, slug').single()
    : await supabase.from('events').insert(payload).select('id, slug').single();

  if (error) {
    if (error.code === '23505') {
      return {
        ok: false,
        error: 'Ce slug est déjà utilisé.',
        fieldErrors: { slug: 'Ce slug est déjà utilisé par un autre événement' },
      };
    }
    return { ok: false, error: dbErrorMessage(error) };
  }

  revalidatePublicPages(data.slug, previousSlug);
  return { ok: true, data };
}

export async function setEventPublished(id: string, published: boolean): Promise<ActionResult> {
  const staff = await getCurrentStaff();
  if (!staff) return UNAUTHORIZED;
  if (!uuidSchema.safeParse(id).success) return { ok: false, error: 'Identifiant invalide.' };

  const { data, error } = await staff.supabase
    .from('events')
    .update({ is_published: published })
    .eq('id', id)
    .select('slug')
    .single();
  if (error) return { ok: false, error: dbErrorMessage(error) };

  revalidatePublicPages(data.slug);
  return { ok: true };
}

async function uniqueSlug(supabase: SupabaseClient, base: string) {
  const root = `${base.replace(/-copie(-\d+)?$/, '')}-copie`.slice(0, 92);
  const { data } = await supabase.from('events').select('slug').like('slug', `${root}%`);
  const taken = new Set((data ?? []).map((row) => row.slug));
  if (!taken.has(root)) return root;
  let n = 2;
  while (taken.has(`${root}-${n}`)) n += 1;
  return `${root}-${n}`;
}

export async function duplicateEvent(id: string): Promise<ActionResult<SavedEvent>> {
  const staff = await getCurrentStaff();
  if (!staff) return UNAUTHORIZED;
  if (!uuidSchema.safeParse(id).success) return { ok: false, error: 'Identifiant invalide.' };

  const { supabase } = staff;
  const { data: source, error: readError } = await supabase.from('events').select('*').eq('id', id).single();
  if (readError || !source) return { ok: false, error: 'Événement introuvable.' };

  const { id: _id, created_at: _createdAt, updated_at: _updatedAt, ...rest } = source;
  void [_id, _createdAt, _updatedAt];
  const copy = {
    ...rest,
    title: `${source.title} (copie)`.slice(0, 160),
    slug: await uniqueSlug(supabase, source.slug),
    is_published: false,
    is_featured: false,
  };

  const { data, error } = await supabase.from('events').insert(copy).select('id, slug').single();
  if (error) return { ok: false, error: dbErrorMessage(error) };

  revalidatePublicPages();
  return { ok: true, data };
}

export async function deleteEvent(id: string): Promise<ActionResult> {
  const staff = await getCurrentStaff();
  if (!staff) return UNAUTHORIZED;
  if (!uuidSchema.safeParse(id).success) return { ok: false, error: 'Identifiant invalide.' };

  const { supabase } = staff;
  const { data, error } = await supabase.from('events').delete().eq('id', id).select('slug, cover_image_url').single();
  if (error) return { ok: false, error: dbErrorMessage(error) };

  // Supprime l'image de couverture si plus aucun événement ne l'utilise (les copies la partagent).
  const path = storagePathFromUrl(data.cover_image_url);
  if (path) {
    const { count } = await supabase
      .from('events')
      .select('id', { count: 'exact', head: true })
      .eq('cover_image_url', data.cover_image_url);
    if (!count) await supabase.storage.from(STORAGE_BUCKET).remove([path]);
  }

  revalidatePublicPages(data.slug);
  return { ok: true };
}
