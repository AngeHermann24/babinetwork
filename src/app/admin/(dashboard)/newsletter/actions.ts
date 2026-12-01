'use server';

import { UNAUTHORIZED, getSectionStaff } from '@/lib/auth';
import { getPrisma } from '@/lib/prisma';
import { dbErrorMessage } from '@/lib/revalidate';
import { uuidSchema } from '@/lib/validation';
import type { ActionResult } from '@/types';

export async function deleteSubscriber(id: string): Promise<ActionResult> {
  const staff = await getSectionStaff('newsletter');
  const prisma = getPrisma();
  if (!staff || !prisma) return UNAUTHORIZED;
  if (!uuidSchema.safeParse(id).success) return { ok: false, error: 'Identifiant invalide.' };

  try {
    await prisma.newsletterSubscriber.delete({ where: { id } });
  } catch (error) {
    return { ok: false, error: dbErrorMessage(error as { code?: string; message: string }) };
  }
  return { ok: true };
}
