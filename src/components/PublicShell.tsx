import { Facebook, Instagram, Linkedin, Music2 } from 'lucide-react';
import Link from 'next/link';
import { JoinButton } from '@/components/JoinButton';
import { Logo } from '@/components/Logo';
import { MemberNavLink } from '@/components/MemberNavLink';

const SOCIALS = [
  { label: 'Instagram', href: 'https://www.instagram.com/babi.network/', Icon: Instagram },
  { label: 'TikTok', href: 'https://www.tiktok.com/@babi.network', Icon: Music2 },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/babi-network', Icon: Linkedin },
  { label: 'Facebook', href: 'https://facebook.com/babi.network225', Icon: Facebook },
];

/** Mise en page publique : plein écran sur mobile, barre de navigation + pied de page sur ordinateur. */
export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-page">
      <nav
        className="sticky top-0 z-30 hidden border-b border-gold/10 bg-page/85 backdrop-blur md:block"
        aria-label="Navigation principale"
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-8">
          <Link href="/" className="rounded-xl" aria-label="Babi network – accueil">
            <Logo compact />
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/#evenements"
              className="rounded-full px-4 py-2 text-[14px] font-semibold text-navy transition hover:bg-cream"
            >
              Prochains événements
            </Link>
            <Link
              href="/membres"
              className="rounded-full px-4 py-2 text-[14px] font-semibold text-navy transition hover:bg-cream"
            >
              Annuaire
            </Link>
            <MemberNavLink className="rounded-full px-4 py-2 text-[14px] font-semibold text-navy transition hover:bg-cream" />
            <JoinButton className="h-10 px-5 text-[14px]" />
          </div>
        </div>
      </nav>

      <div className="flex-1">{children}</div>

      <footer className="border-t border-gold/10 px-6 py-8 text-center text-[13px] text-ink-muted md:py-10">
        <Logo compact className="opacity-80" />
        <p className="mt-2">Ne manquez plus un événement de networking</p>
        <ul className="mt-4 flex items-center justify-center gap-2" aria-label="Nos réseaux sociaux">
          {SOCIALS.map(({ label, href, Icon }) => (
            <li key={href}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center rounded-full text-ink-muted transition hover:bg-cream hover:text-gold"
                aria-label={`${label} (ouvre un nouvel onglet)`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </footer>
    </div>
  );
}
