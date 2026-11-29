import type { Metadata } from 'next';
import { LayoutDashboard, LogOut, TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { ToastProvider } from '@/components/Toast';
import { Logo } from '@/components/Logo';
import { buttonClasses } from '@/components/ui/Button';
import { requireUser } from '@/lib/auth';
import { getPrisma, toIsoRow } from '@/lib/prisma';
import type { Member } from '@/types';
import { memberSignOut } from './actions';
import { MemberProfileForm } from './MemberProfileForm';

export const metadata: Metadata = { title: 'Mon espace' };
export const dynamic = 'force-dynamic';

export default async function MemberSpacePage() {
  const { user } = await requireUser();
  const prisma = getPrisma();
  const [profile, memberRow] = prisma
    ? await Promise.all([
        prisma.profile.findUnique({ where: { id: user.id }, select: { role: true } }).catch(() => null),
        prisma.member.findUnique({ where: { id: user.id } }).catch(() => null),
      ])
    : [null, null];
  const member = memberRow ? (toIsoRow(memberRow) as Member) : null;
  const isStaff = profile?.role === 'admin' || profile?.role === 'editor';

  return (
    <ToastProvider>
      <main className="min-h-dvh bg-[radial-gradient(ellipse_at_top,#FBF3E0_0%,#F7F5F0_60%)] px-4 py-8">
        <div className="mx-auto max-w-[560px]">
          <div className="flex items-center justify-between">
            <Link href="/" aria-label="Retour au site">
              <Logo compact />
            </Link>
            <form action={memberSignOut}>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold text-ink-muted transition hover:bg-white hover:text-red-700"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Se déconnecter
              </button>
            </form>
          </div>

          <div className="mt-8 rounded-3xl bg-white p-6 shadow-card sm:p-8">
            <h1 className="text-[22px] font-bold text-navy">Mon espace</h1>

            {isStaff ? (
              <>
                <p className="mt-1 text-[14px] text-ink-muted">
                  {user.email} — compte {profile?.role === 'admin' ? 'administrateur' : 'éditeur'} de l’équipe Babi
                  network. La fiche de l’annuaire est réservée aux membres.
                </p>
                <Link href="/admin" className={`${buttonClasses('primary')} mt-6 w-full`}>
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  Accéder au back-office
                </Link>
              </>
            ) : (
              <>
                <p className="mt-1 text-[14px] text-ink-muted">
                  {user.email} — complétez votre fiche pour apparaître dans{' '}
                  <Link href="/membres" className="font-semibold text-navy underline decoration-gold/60 underline-offset-4">
                    l’annuaire des membres
                  </Link>
                  .
                </p>

                {member?.is_blocked && (
                  <p className="mt-5 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-[13px] text-amber-800" role="alert">
                    <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    Votre fiche a été masquée par l’équipe. Contactez-nous pour plus d’informations.
                  </p>
                )}

                <div className="mt-6">
                  <MemberProfileForm userId={user.id} member={member} />
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </ToastProvider>
  );
}
