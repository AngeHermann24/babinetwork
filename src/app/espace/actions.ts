'use server';

import { redirect } from 'next/navigation';
import { UNAUTHORIZED, getCurrentUser } from '@/lib/auth';
import { getPrisma, toIsoRow } from '@/lib/prisma';
import { revalidatePublicPages } from '@/lib/revalidate';
import { fieldErrorsFrom, memberProfileSchema, toMemberPayload, type MemberProfileValues } from '@/lib/validation';
import type { ActionResult, Member } from '@/types';

/** Crée ou met à jour la fiche annuaire de l'utilisateur connecté. */
export async function saveMemberProfile(input: MemberProfileValues): Promise<ActionResult<Member>> {
  const session = await getCurrentUser();
  const prisma = getPrisma();
  if (!session || !prisma) return UNAUTHORIZED;

  const parsed = memberProfileSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: 'Veuillez corriger les champs en erreur.', fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  const payload = toMemberPayload(parsed.data);
  const data = await prisma.member
    .upsert({ where: { id: session.user.id }, create: { id: session.user.id, ...payload }, update: payload })
    .catch(() => null);
  if (!data) return { ok: false, error: "L'enregistrement a échoué. Réessayez dans un instant." };

  revalidatePublicPages();
  return { ok: true, data: toIsoRow(data) as Member };
}

export async function memberSignOut() {
  const session = await getCurrentUser();
  if (session) await session.supabase.auth.signOut();
  redirect('/');
}
