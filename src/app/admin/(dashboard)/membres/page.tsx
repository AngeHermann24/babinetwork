import type { Metadata } from 'next';
import { PageHeader } from '@/components/admin/PageHeader';
import { requireSection } from '@/lib/auth';
import { getPrisma, toIsoRow } from '@/lib/prisma';
import type { Member } from '@/types';
import { MembersManager } from './MembersManager';

export const metadata: Metadata = { title: 'Membres' };

export default async function MembersAdminPage() {
  await requireSection('membres');
  const prisma = getPrisma();
  if (!prisma) throw new Error('Base de données non configurée (DATABASE_URL).');
  const data = await prisma.member.findMany({ orderBy: { created_at: 'desc' } });
  const members = data.map((row) => toIsoRow(row) as Member);

  return (
    <>
      <PageHeader
        title="Membres"
        description="Fiches de l’annuaire public : bloquez une fiche pour la masquer, ou supprimez-la."
      />
      <MembersManager members={members} />
    </>
  );
}
