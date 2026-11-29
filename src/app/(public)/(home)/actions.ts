'use server';

import { getPrisma } from '@/lib/prisma';
import { fieldErrorsFrom, newsletterSchema, type NewsletterValues } from '@/lib/validation';
import type { ActionResult } from '@/types';

/** Inscrit une adresse e-mail à la newsletter. Les doublons sont confirmés silencieusement. */
export async function subscribeNewsletter(input: NewsletterValues): Promise<ActionResult> {
  const parsed = newsletterSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: 'Veuillez corriger les champs en erreur.', fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  // Mode démo : base non configurée, rien à enregistrer.
  const prisma = getPrisma();
  if (!prisma) return { ok: true };

  try {
    await prisma.newsletterSubscriber.create({
      data: {
        email: parsed.data.email.toLowerCase(),
        full_name: parsed.data.full_name,
        company: parsed.data.company || null,
      },
    });
  } catch (error) {
    // P2002 = violation de contrainte unique (e-mail déjà inscrit) : confirmé silencieusement.
    if ((error as { code?: string }).code !== 'P2002') {
      return { ok: false, error: "L'inscription a échoué. Réessayez dans un instant." };
    }
  }
  return { ok: true };
}
