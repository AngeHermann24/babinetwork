import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { EventForm } from '@/components/admin/EventForm';
import { PageHeader } from '@/components/admin/PageHeader';
import { requireSection } from '@/lib/auth';
import { getPrisma, toIsoRow } from '@/lib/prisma';
import { uuidSchema } from '@/lib/validation';
import type { EventRow, Organizer } from '@/types';

export const metadata: Metadata = { title: 'Modifier l’événement' };

export default async function EditEventPage({ params }: { params: { id: string } }) {
  if (!uuidSchema.safeParse(params.id).success) notFound();
  await requireSection('evenements');
  const prisma = getPrisma();
  if (!prisma) throw new Error('Base de données non configurée (DATABASE_URL).');

  const [event, organizers] = await Promise.all([
    prisma.event.findUnique({ where: { id: params.id } }),
    prisma.organizer.findMany({ orderBy: { name: 'asc' } }),
  ]);
  if (!event) notFound();

  return (
    <>
      <PageHeader title="Modifier l’événement" description={event.title} />
      <EventForm
        event={toIsoRow(event) as EventRow}
        organizers={organizers.map((o) => toIsoRow(o) as Organizer)}
        defaultStart=""
        defaultEnd=""
      />
    </>
  );
}
