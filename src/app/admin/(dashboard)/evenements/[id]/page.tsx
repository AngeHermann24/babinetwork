import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { EventForm } from '@/components/admin/EventForm';
import { PageHeader } from '@/components/admin/PageHeader';
import { requireStaff } from '@/lib/auth';
import { uuidSchema } from '@/lib/validation';
import type { EventRow, Organizer } from '@/types';

export const metadata: Metadata = { title: 'Modifier l’événement' };

export default async function EditEventPage({ params }: { params: { id: string } }) {
  if (!uuidSchema.safeParse(params.id).success) notFound();
  const { supabase } = await requireStaff();

  const [{ data: event }, { data: organizers }] = await Promise.all([
    supabase.from('events').select('*').eq('id', params.id).maybeSingle(),
    supabase.from('organizers').select('*').order('name'),
  ]);
  if (!event) notFound();

  return (
    <>
      <PageHeader title="Modifier l’événement" description={event.title} />
      <EventForm
        event={event as EventRow}
        organizers={(organizers ?? []) as Organizer[]}
        defaultStart=""
        defaultEnd=""
      />
    </>
  );
}
