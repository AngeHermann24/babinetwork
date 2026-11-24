import type { Metadata } from 'next';
import { PageHeader } from '@/components/admin/PageHeader';
import { requireStaff } from '@/lib/auth';
import type { Organizer } from '@/types';
import { OrganizersManager } from './OrganizersManager';

export const metadata: Metadata = { title: 'Organisateurs' };

export default async function OrganizersPage() {
  const { supabase } = await requireStaff();
  const { data, error } = await supabase.from('organizers').select('*, events(count)').order('name');
  if (error) throw new Error(error.message);

  const organizers = (data ?? []).map((row) => {
    const { events, ...organizer } = row as Organizer & { events: Array<{ count: number }> };
    return { ...organizer, eventCount: events?.[0]?.count ?? 0 };
  });

  return (
    <>
      <PageHeader title="Organisateurs" description="Structures affichées sur les cartes sous la forme « Organisé par … »." />
      <OrganizersManager organizers={organizers} />
    </>
  );
}
