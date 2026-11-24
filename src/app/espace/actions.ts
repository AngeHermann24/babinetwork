'use server';

import { redirect } from 'next/navigation';
import { UNAUTHORIZED, getCurrentUser } from '@/lib/auth';
import { dbErrorMessage, revalidatePublicPages } from '@/lib/revalidate';
import { fieldErrorsFrom, memberProfileSchema, toMemberPayload, type MemberProfileValues } from '@/lib/validation';
import type { ActionResult, Member } from '@/types';

/** Crée ou met à jour la fiche annuaire de l'utilisateur connecté. */
export async function saveMemberProfile(input: MemberProfileValues): Promise<ActionResult<Member>> {
  const session = await getCurrentUser();
  if (!session) return UNAUTHORIZED;

  const parsed = memberProfileSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: 'Veuillez corriger les champs en erreur.', fieldErrors: fieldErrorsFrom(parsed.error) };
  }

  const { data, error } = await session.supabase
    .from('members')
    .upsert({ id: session.user.id, ...toMemberPayload(parsed.data) }, { onConflict: 'id' })
    .select('*')
    .single();

  if (error) return { ok: false, error: dbErrorMessage(error) };

  revalidatePublicPages();
  return { ok: true, data: data as Member };
}

export async function memberSignOut() {
  const session = await getCurrentUser();
  if (session) await session.supabase.auth.signOut();
  redirect('/');
}
