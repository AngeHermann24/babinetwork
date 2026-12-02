'use server';

import { revalidatePath } from 'next/cache';
import { UNAUTHORIZED, getSectionStaff } from '@/lib/auth';
import { CONTENT_KEYS } from '@/lib/content';
import { getPrisma } from '@/lib/prisma';
import { dbErrorMessage } from '@/lib/revalidate';
import { contentSchema, fieldErrorsFrom, type ContentFormValues } from '@/lib/validation';
import type { ActionResult } from '@/types';

/** Enregistre les textes éditables du site (clé/valeur dans site_content). */
export async function saveSiteContent(input: ContentFormValues): Promise<ActionResult> {
  const staff = await getSectionStaff('contenu');
  const prisma = getPrisma();
  if (!staff || !prisma) return UNAUTHORIZED;

  const parsed = contentSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: 'Veuillez corriger les champs en erreur.', fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  try {
    await prisma.$transaction(
      CONTENT_KEYS.map((key) =>
        prisma.siteContent.upsert({
          where: { key },
          create: { key, value: parsed.data[key] },
          update: { value: parsed.data[key], updated_at: new Date() },
        }),
      ),
    );
  } catch (error) {
    return { ok: false, error: dbErrorMessage(error as { code?: string; message: string }) };
  }

  // Le texte du pied de page et l'en-tête sont communs à toutes les pages publiques.
  revalidatePath('/', 'layout');
  return { ok: true };
}
