import type { Metadata } from 'next';
import { EventForm } from '@/components/admin/EventForm';
import { PageHeader } from '@/components/admin/PageHeader';
import { requireStaff } from '@/lib/auth';
import { formatAbidjan } from '@/lib/dates';
import type { Organizer } from '@/types';

export const metadata: Metadata = { title: 'Nouvel événement' };

export default async function NewEventPage() {
  const { supabase } = await requireStaff();
  const { data: organizers } = await supabase.from('organizers').select('*').order('name');

  const tomorrow = new Date(Date.now() + 86_400_000);
  const day = formatAbidjan(tomorrow, 'yyyy-MM-dd');

  return (
    <>
      <PageHeader title="Nouvel événement" description="Les champs marqués d’un astérisque sont obligatoires." />
      <EventForm organizers={(organizers ?? []) as Organizer[]} defaultStart={`${day}T18:00`} defaultEnd={`${day}T21:00`} />
    </>
  );
}
