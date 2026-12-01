import { Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader } from '@/components/admin/PageHeader';
import { buttonClasses } from '@/components/ui/Button';
import { requireSection } from '@/lib/auth';
import { getPrisma, toIsoRow } from '@/lib/prisma';
import type { EventWithOrganizer } from '@/types';
import { EventsTable } from './EventsTable';

export const metadata: Metadata = { title: 'Événements' };

export default async function AdminEventsPage() {
  await requireSection('evenements');
  const prisma = getPrisma();
  if (!prisma) throw new Error('Base de données non configurée (DATABASE_URL).');

  const data = await prisma.event.findMany({
    include: { organizer: { select: { id: true, name: true, logo_url: true } } },
    orderBy: { start_at: 'desc' },
  });
  const events = data.map((row) => toIsoRow(row) as unknown as EventWithOrganizer);

  return (
    <>
      <PageHeader
        title="Événements"
        description="Créez, publiez et gérez les événements de l’agenda."
        actions={
          <Link href="/admin/evenements/nouveau" className={buttonClasses('primary')}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Nouvel événement
          </Link>
        }
      />
      <EventsTable events={events} now={new Date().toISOString()} />
    </>
  );
}
