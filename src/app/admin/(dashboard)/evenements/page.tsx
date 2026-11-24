import { Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader } from '@/components/admin/PageHeader';
import { buttonClasses } from '@/components/ui/Button';
import { requireStaff } from '@/lib/auth';
import type { EventWithOrganizer } from '@/types';
import { EventsTable } from './EventsTable';

export const metadata: Metadata = { title: 'Événements' };

export default async function AdminEventsPage() {
  const { supabase } = await requireStaff();
  const { data, error } = await supabase
    .from('events')
    .select('*, organizer:organizers(id, name, logo_url)')
    .order('start_at', { ascending: false });

  if (error) throw new Error(error.message);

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
      <EventsTable events={(data ?? []) as EventWithOrganizer[]} now={new Date().toISOString()} />
    </>
  );
}
