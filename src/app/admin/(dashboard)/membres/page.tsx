import type { Metadata } from 'next';
import { PageHeader } from '@/components/admin/PageHeader';
import { requireStaff } from '@/lib/auth';
import type { Member } from '@/types';
import { MembersManager } from './MembersManager';

export const metadata: Metadata = { title: 'Membres' };

export default async function MembersAdminPage() {
  const { supabase } = await requireStaff();
  const { data, error } = await supabase.from('members').select('*').order('created_at', { ascending: false });
  if (error) throw new Error(error.message);

  return (
    <>
      <PageHeader
        title="Membres"
        description="Fiches de l’annuaire public : bloquez une fiche pour la masquer, ou supprimez-la."
      />
      <MembersManager members={(data ?? []) as Member[]} />
    </>
  );
}
