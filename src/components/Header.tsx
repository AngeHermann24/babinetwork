import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { JoinButton } from '@/components/JoinButton';
import { Logo } from '@/components/Logo';

export function Header() {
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
          Communauté d’affaires&nbsp;• Abidjan&nbsp;• Côte d’Ivoire
        </p>
        <h1 className="mx-auto mt-5 max-w-3xl text-[32px] font-bold leading-[1.12] tracking-[-0.02em] text-white md:mx-0 md:text-[56px] lg:text-[62px]">
          Le réseau qui transforme les <span className="text-gold-light">rencontres</span> en
          opportunités <span className="text-white/40">à Abidjan.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-[14.5px] leading-relaxed text-white/70 md:mx-0 md:text-[17px]">
          Babi network fédère les professionnels d’Abidjan&nbsp;: afterworks, conférences, cocktails et
          rencontres entrepreneuriales réunis en un seul agenda — pour connecter, échanger et développer
          votre réseau dans une dynamique bienveillante et ouverte.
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
