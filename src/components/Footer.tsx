import { Globe, Mail, MapPin } from 'lucide-react';
import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { SocialLinks } from '@/components/SocialLinks';
import { SITE_URL } from '@/lib/env';
import { WHATSAPP_GROUP_URL } from '@/lib/socials';

const COMMUNITY_LINKS = [
  { href: '/a-propos', label: 'À propos' },
  { href: '/#evenements', label: 'Agenda' },
  { href: '/membres', label: 'Annuaire' },
  { href: WHATSAPP_GROUP_URL, label: 'Nous rejoindre', external: true },
];

const RESOURCE_LINKS = [
  { href: '/faq', label: 'FAQ' },
  { href: '/confidentialite', label: 'Confidentialité' },
  { href: '/confidentialite#donnees-personnelles', label: 'Utilisation des données personnelles' },
];

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-gold-700">{title}</h2>
      <ul className="mt-3 space-y-2 text-[14px]">{children}</ul>
    </div>
  );
}

const linkClass = 'text-ink-muted transition hover:text-navy hover:underline hover:decoration-gold/60 hover:underline-offset-4';

/** Pied de page du site : colonnes de navigation, contact, réseaux sociaux et copyright. */
export function Footer() {
  const siteUrl = SITE_URL.replace(/^https?:\/\//, '');

  return (
    <footer className="border-t border-gold/10 px-6 py-10 md:py-14">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr_1.2fr]">
          <div>
            <Logo compact />
            <p className="mt-4 max-w-xs text-[13.5px] leading-relaxed text-ink-muted">
              Ne manquez plus un événement de networking : Babi network centralise les rendez-vous
              professionnels d’Abidjan pour connecter, échanger et grandir ensemble.
            </p>
            <Link
              href="/inscription"
              className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-gold-gradient px-6 text-[14px] font-semibold text-white shadow-gold transition hover:brightness-105 active:scale-[0.98]"
            >
              Devenez membre
            </Link>
          </div>

          <FooterColumn title="Communauté">
            {COMMUNITY_LINKS.map(({ href, label, external }) => (
              <li key={href}>
                {external ? (
                  <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    {label}
                  </a>
                ) : (
                  <Link href={href} className={linkClass}>
                    {label}
                  </Link>
                )}
              </li>
            ))}
          </FooterColumn>

          <FooterColumn title="Ressources">
            {RESOURCE_LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className={linkClass}>
                  {label}
                </Link>
              </li>
            ))}
          </FooterColumn>

          <FooterColumn title="Contact">
            <li className="flex items-center gap-2.5 text-ink-muted">
              <MapPin className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              Abidjan, Côte d’Ivoire
            </li>
            <li>
              <a href="mailto:contact@babinetwork.ci" className={`flex items-center gap-2.5 ${linkClass}`}>
                <Mail className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                contact@babinetwork.ci
              </a>
            </li>
            <li>
              <a href={SITE_URL} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-2.5 ${linkClass}`}>
                <Globe className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                {siteUrl}
              </a>
            </li>
          </FooterColumn>
        </div>

        <div className="mt-10 flex flex-col items-center gap-4 border-t border-gold/10 pt-6 sm:flex-row sm:justify-between">
          <SocialLinks iconClassName="h-[18px] w-[18px]" />
          <p className="text-[12.5px] text-ink-muted">
            © {new Date().getFullYear()} Babi network — Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
}
