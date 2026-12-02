import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { Logo } from '@/components/Logo';
import { MemberNavLink } from '@/components/MemberNavLink';
import { SocialLinks } from '@/components/SocialLinks';

/** Mise en page publique : plein écran sur mobile, barre de navigation + pied de page sur ordinateur. */
export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-page">
      <nav
        className="sticky top-0 z-30 hidden border-b border-gold/10 bg-page/85 backdrop-blur md:block"
        aria-label="Navigation principale"
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link href="/" className="rounded-xl" aria-label="Babi network – accueil">
            <Logo compact />
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/a-propos"
              className="rounded-full px-4 py-2 text-[14px] font-semibold text-navy transition hover:bg-cream"
            >
              À propos
            </Link>
            <Link
              href="/#evenements"
              className="rounded-full px-4 py-2 text-[14px] font-semibold text-navy transition hover:bg-cream"
            >
              Agenda
            </Link>
            <Link
              href="/membres"
              className="rounded-full px-4 py-2 text-[14px] font-semibold text-navy transition hover:bg-cream"
            >
              Annuaire
            </Link>
            <MemberNavLink className="rounded-full px-4 py-2 text-[14px] font-semibold text-navy transition hover:bg-cream" />
            <Link
              href="/connexion"
              className="inline-flex h-10 items-center justify-center rounded-full bg-gold-gradient px-5 text-[14px] font-semibold text-white transition"
            >
              Se connecter
            </Link>
            <SocialLinks className="mx-1" iconClassName="h-4 w-4" linkClassName="h-8 w-8" />
          </div>
        </div>
      </nav>

      <div className="flex-1">{children}</div>

      <Footer />
    </div>
  );
}
