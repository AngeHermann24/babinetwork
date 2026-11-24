import 'server-only';
import { getDemoMembers } from '@/lib/demo-members';
import { createPublicClient } from '@/lib/supabase/public';
import type { PublicMember } from '@/types';

const PUBLIC_MEMBER_COLUMNS = 'id, full_name, role_title, company, bio, photo_url, linkedin_url';

/** Sans Supabase configuré : données de démo en développement, rien en production. */
const fallbackMembers = () => (process.env.NODE_ENV === 'development' ? getDemoMembers() : []);

/** Fiches membres visibles et non bloquées, triées par nom. */
export async function getPublicMembers(limit?: number): Promise<PublicMember[]> {
  const supabase = createPublicClient();
  if (!supabase) {
    const members = fallbackMembers();
    return limit ? members.slice(0, limit) : members;
  }

  let query = supabase
    .from('members')
    .select(PUBLIC_MEMBER_COLUMNS)
    .eq('is_visible', true)
    .eq('is_blocked', false)
    .order('full_name', { ascending: true });
  if (limit) query = query.limit(limit);

  const { data, error } = await query;
  if (error) throw new Error(`Impossible de charger les membres : ${error.message}`);
  return (data ?? []) as unknown as PublicMember[];
}
