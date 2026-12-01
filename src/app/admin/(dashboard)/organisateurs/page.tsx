import type { Metadata } from 'next';
import { PageHeader } from '@/components/admin/PageHeader';
import { requireSection } from '@/lib/auth';
import { getPrisma, toIsoRow } from '@/lib/prisma';
import type { Organizer } from '@/types';
import { OrganizersManager } from './OrganizersManager';

export const metadata: Metadata = { title: 'Organisateurs' };

export default async function OrganizersPage() {
  await requireSection('organisateurs');
  const prisma = getPrisma();
  if (!prisma) throw new Error('Base de données non configurée (DATABASE_URL).');

  const data = await prisma.organizer.findMany({
    include: { _count: { select: { events: true } } },
    orderBy: { name: 'asc' },
  });
  const organizers = data.map(({ _count, ...row }) => ({
    ...(toIsoRow(row) as Organizer),
    eventCount: _count.events,
  }));

  return (
    <>
      <PageHeader title="Organisateurs" description="Structures affichées sur les cartes sous la forme « Organisé par … »." />
      <OrganizersManager organizers={organizers} />
    </>
  );
}
