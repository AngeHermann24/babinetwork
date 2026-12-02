import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { JoinButton } from '@/components/JoinButton';
import { Logo } from '@/components/Logo';
import { CONTENT_DEFAULTS } from '@/lib/content';

interface HeaderProps {
  eyebrow?: string;
  title?: string;
  accent?: string;
  description?: string;
}

/** En-tête de la page d'accueil. Les textes viennent de site_content (props), avec les valeurs par défaut sinon. */
export function Header({
  eyebrow = CONTENT_DEFAULTS.home_eyebrow,
  title = CONTENT_DEFAULTS.home_title,
  accent = CONTENT_DEFAULTS.home_title_accent,
  description = CONTENT_DEFAULTS.home_description,
}: HeaderProps) {
  const normalizedAccent = accent.trim();
  const accentIndex = normalizedAccent ? title.toLowerCase().indexOf(normalizedAccent.toLowerCase()) : -1;

  return (
    <header className="relative overflow-hidden bg-navy-dark">
      {/* Mobile : pas de barre de navigation, le logo apparaît ici */}
      <div className="relative flex justify-center pt-6 md:hidden">
        <Link href="/" className="rounded-2xl bg-page px-4 py-1.5" aria-label="Babi network – accueil">
          <Logo compact className="[&>img]:h-9" />
        </Link>
      </div>

      <div className="relative mx-auto max-w-6xl px-6 pb-14 pt-10 text-center md:px-8 md:pb-24 md:pt-20 md:text-left">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-light md:text-[13px]">
          {eyebrow}
        </p>
        <h1 className="mx-auto mt-5 max-w-3xl text-[32px] font-bold leading-[1.12] tracking-[-0.02em] text-white md:mx-0 md:text-[56px] lg:text-[62px]">
          {accentIndex === -1 ? (
            title
          ) : (
            <>
              {title.slice(0, accentIndex)}
              <span className="text-gold-light">{title.slice(accentIndex, accentIndex + normalizedAccent.length)}</span>
              <span className="text-white/40">{title.slice(accentIndex + normalizedAccent.length)}</span>
            </>
          )}
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-[14.5px] leading-relaxed text-white/70 md:mx-0 md:text-[17px]">
          {description}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 md:justify-start">
          <JoinButton className="h-12 px-7 text-[15px]" />
          <Link
            href="/#evenements"
            className="inline-flex h-12 items-center gap-2 rounded-full border border-white/25 px-7 text-[15px] font-semibold text-white transition hover:border-gold-light hover:text-gold-light"
          >
            Voir l’agenda
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  );
}
