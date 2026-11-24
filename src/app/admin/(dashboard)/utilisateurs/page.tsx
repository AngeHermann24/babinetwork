import type { Metadata } from 'next';
import { PageHeader } from '@/components/admin/PageHeader';
import { requireAdmin } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import type { Role } from '@/types';
import { UsersManager, type ManagedUser } from './UsersManager';

export const metadata: Metadata = { title: 'Utilisateurs' };

export default async function UsersPage() {
  const { user: currentUser, supabase } = await requireAdmin();
  const admin = createAdminClient();

  const { data: profiles } = await supabase.from('profiles').select('id, role, created_at');
  const roles = new Map((profiles ?? []).map((p) => [p.id as string, p.role as Role]));

  let users: ManagedUser[] = [];
  if (admin) {
    const { data, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
    if (error) throw new Error(error.message);
    users = data.users
      .map((u) => ({
        id: u.id,
        email: u.email ?? '(sans e-mail)',
        role: roles.get(u.id) ?? null,
        confirmed: Boolean(u.email_confirmed_at || u.confirmed_at),
        lastSignInAt: u.last_sign_in_at ?? null,
        invitedAt: u.invited_at ?? null,
      }))
      .sort((a, b) => Number(b.role !== null) - Number(a.role !== null) || a.email.localeCompare(b.email));
  }

  return (
    <>
      <PageHeader title="Utilisateurs" description="Invitez des éditeurs et gérez les rôles d’accès au back-office." />
      <UsersManager users={users} currentUserId={currentUser.id} serviceKeyConfigured={Boolean(admin)} />
    </>
  );
}
