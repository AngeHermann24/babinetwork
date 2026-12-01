'use server';

import { revalidatePath } from 'next/cache';
import { UNAUTHORIZED, getSectionStaff } from '@/lib/auth';
import { APROPOS_KEYS } from '@/lib/content';
import { getPrisma } from '@/lib/prisma';
import { dbErrorMessage } from '@/lib/revalidate';
import { aproposSchema, fieldErrorsFrom, type AproposFormValues } from '@/lib/validation';
import type { ActionResult } from '@/types';

/** Enregistre les textes de la page « À propos » (clé/valeur dans site_content). */
export async function saveApropos(input: AproposFormValues): Promise<ActionResult> {
  const staff = await getSectionStaff('contenu');
  const prisma = getPrisma();
  if (!staff || !prisma) return UNAUTHORIZED;

  const parsed = aproposSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: 'Veuillez corriger les champs en erreur.', fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  try {
    await prisma.$transaction(
      APROPOS_KEYS.map((key) =>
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

  revalidatePath('/a-propos');
  return { ok: true };
}
