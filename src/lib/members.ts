import 'server-only';
import { getDemoMembers } from '@/lib/demo-members';
import { getPrisma, toIsoRow } from '@/lib/prisma';
import type { PublicMember } from '@/types';

const publicMemberSelect = {
  id: true,
  full_name: true,
  role_title: true,
  company: true,
  bio: true,
  photo_url: true,
  linkedin_url: true,
} as const;

/** Sans base configurée (DATABASE_URL absent) : données de démo (dev et déploiements de démonstration). */
const fallbackMembers = () => getDemoMembers();

/** Membres visibles et non bloqués, ordre alphabétique par défaut ou plus récents d'abord. */
export async function getPublicMembers(limit?: number, order: 'name' | 'recent' = 'name'): Promise<PublicMember[]> {
  const prisma = getPrisma();
  if (!prisma) return fallbackMembers().slice(0, limit ?? Number.MAX_SAFE_INTEGER);

  const rows = await prisma.member.findMany({
    select: publicMemberSelect,
    where: { is_visible: true, is_blocked: false },
    orderBy: order === 'recent' ? { created_at: 'desc' } : { full_name: 'asc' },
    ...(limit ? { take: limit } : {}),
  });
  return rows.map((row) => toIsoRow(row) as unknown as PublicMember);
}
