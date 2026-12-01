'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Building2, CalendarDays, ExternalLink, FileText, LayoutDashboard, LogOut, Mail, Menu, Users, UsersRound, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { signOut } from '@/app/admin/actions';
import { Logo } from '@/components/Logo';
import { ROLE_LABELS, canAccess, type AdminSection } from '@/lib/roles';
import { cn } from '@/lib/utils';
import type { Role } from '@/types';

const NAV: Array<{ href: string; label: string; Icon: typeof LayoutDashboard; exact?: boolean; section: AdminSection }> = [
  { href: '/admin', label: 'Tableau de bord', Icon: LayoutDashboard, exact: true, section: 'dashboard' },
  { href: '/admin/evenements', label: 'Événements', Icon: CalendarDays, section: 'evenements' },
  { href: '/admin/organisateurs', label: 'Organisateurs', Icon: Building2, section: 'organisateurs' },
  { href: '/admin/membres', label: 'Membres', Icon: UsersRound, section: 'membres' },
  { href: '/admin/newsletter', label: 'Newsletter', Icon: Mail, section: 'newsletter' },
  { href: '/admin/contenu', label: 'Contenu', Icon: FileText, section: 'contenu' },
  { href: '/admin/utilisateurs', label: 'Utilisateurs', Icon: Users, section: 'utilisateurs' },
];

function Sidebar({ email, role, onNavigate }: { email: string; role: Role; onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col">
      <div className="px-6 pb-6 pt-7">
        <Link href="/admin" onClick={onNavigate} aria-label="Tableau de bord">
          <Logo compact />
        </Link>
        <p className="mt-1 pl-10 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">Back-office</p>
      </div>

      <nav className="flex-1 space-y-1 px-3" aria-label="Navigation du back-office">
        {NAV.filter((item) => canAccess(role, item.section)).map(({ href, label, Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium transition',
                active ? 'bg-navy text-white shadow-soft' : 'text-ink-muted hover:bg-cream hover:text-navy',
              )}
            >
              <Icon className={cn('h-[18px] w-[18px]', active ? 'text-gold-300' : 'text-gold')} aria-hidden="true" />
              {label}
            </Link>
          );
        })}
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium text-ink-muted transition hover:bg-cream hover:text-navy"
        >
          <ExternalLink className="h-[18px] w-[18px] text-gold" aria-hidden="true" />
          Voir le site
        </a>
      </nav>

      <div className="border-t border-gray-200/70 p-4">
        <div className="mb-3 min-w-0 px-2">
          <p className="truncate text-[13px] font-medium text-ink" title={email}>
            {email}
          </p>
          <p className="text-[12px] text-ink-muted">{ROLE_LABELS[role]}</p>
        </div>
        <form action={signOut}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium text-ink-muted transition hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
            Se déconnecter
          </button>
        </form>
      </div>
    </div>
  );
}

export function AdminShell({ email, role, children }: { email: string; role: Role; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="min-h-dvh lg:pl-64">
      <a href="#admin-main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-4 focus:py-2">
        Aller au contenu
      </a>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-gray-200/70 bg-white lg:block">
        <Sidebar email={email} role={role} />
      </aside>

      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-gray-200/70 bg-white/90 px-4 backdrop-blur lg:hidden">
        <Link href="/admin" aria-label="Tableau de bord">
          <Logo compact />
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-full text-navy hover:bg-gray-100"
          aria-label="Ouvrir le menu"
          aria-expanded={open}
        >
          <Menu className="h-6 w-6" aria-hidden="true" />
        </button>
      </header>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <motion.div
              className="absolute inset-0 bg-[#0B1220]/50"
              onClick={() => setOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              aria-hidden="true"
            />
            <motion.aside
              className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-white shadow-sheet"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 400, damping: 40 }}
              aria-label="Menu"
            >
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100"
                aria-label="Fermer le menu"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
              <Sidebar email={email} role={role} onNavigate={() => setOpen(false)} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <main id="admin-main" className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        {children}
      </main>
    </div>
  );
}
