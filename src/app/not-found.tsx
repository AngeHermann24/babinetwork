import Link from 'next/link';
import { Logo } from '@/components/Logo';

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-page px-6 text-center">
      <Logo />
      <p className="mt-10 text-[64px] font-bold leading-none text-gold">404</p>
      <h1 className="mt-3 text-[22px] font-bold text-navy">Page introuvable</h1>
      <p className="mt-2 max-w-xs text-[15px] text-ink-muted">La page que vous cherchez n&apos;existe pas ou a été déplacée.</p>
      <Link href="/" className="btn-primary mt-8 max-w-xs">
        Retour à l&apos;agenda
      </Link>
    </main>
  );
}
