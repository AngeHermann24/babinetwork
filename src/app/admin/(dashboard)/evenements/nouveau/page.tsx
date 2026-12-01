import type { Metadata } from 'next';
import { EventForm } from '@/components/admin/EventForm';
import { PageHeader } from '@/components/admin/PageHeader';
import { requireSection } from '@/lib/auth';
import { formatAbidjan } from '@/lib/dates';
import { getPrisma, toIsoRow } from '@/lib/prisma';
import type { Organizer } from '@/types';

export const metadata: Metadata = { title: 'Nouvel événement' };

export default async function NewEventPage() {
  await requireSection('evenements');
  const prisma = getPrisma();
  if (!prisma) throw new Error('Base de données non configurée (DATABASE_URL).');
  const rows = await prisma.organizer.findMany({ orderBy: { name: 'asc' } });
  const organizers = rows.map((o) => toIsoRow(o) as Organizer);

  const tomorrow = new Date(Date.now() + 86_400_000);
  const day = formatAbidjan(tomorrow, 'yyyy-MM-dd');

  return (
    <>
      <PageHeader title="Nouvel événement" description="Les champs marqués d’un astérisque sont obligatoires." />
      <EventForm organizers={organizers} defaultStart={`${day}T18:00`} defaultEnd={`${day}T21:00`} />
    </>
  );
}
