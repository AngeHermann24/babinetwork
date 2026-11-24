import { AdminShell } from '@/components/admin/AdminShell';
import { requireStaff } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, role } = await requireStaff();

  return (
    <AdminShell email={user.email ?? ''} role={role}>
      {children}
    </AdminShell>
  );
}
