import Image from 'next/image';
import Link from 'next/link';
import { JoinButton } from '@/components/JoinButton';
import { Logo } from '@/components/Logo';

const SKYLINE_ALT = 'Abidjan : le pont Alassane Ouattara et le Plateau vus du ciel';
const SKYLINE_SRC = '/images/abidjan-pont.jpg';

export function Header() {
  return (
    <header className="relative">
      {/* Mobile : identique à la maquette */}
      <div className="md:hidden">
        <div className="relative h-[262px] overflow-hidden bg-[#F3F6FA]">
          <Image
            src={SKYLINE_SRC}
            alt={SKYLINE_ALT}
            fill
            priority
            sizes="100vw"
            className="object-cover object-[42%_50%]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-white/75 via-white/0 via-35% to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent via-page/80 to-page" />
        </div>

        <div className="absolute inset-x-0 top-0 flex justify-center pt-8">
          <Link href="/" className="rounded-2xl" aria-label="Babi network – accueil">
            <Logo />
          </Link>
        </div>

        <div className="relative -mt-[54px] px-6 text-center">
          <h1 className="text-[27px] font-bold leading-tight tracking-[-0.01em] text-navy">L’agenda networking</h1>
          <p className="mt-1 text-[15px] text-ink-muted">Abidjan • Prochains événements</p>
          <JoinButton className="mt-4 h-11 px-6 text-[15px]" />
        </div>
      </div>

      {/* Ordinateur : image panoramique pleine largeur, titre superposé */}
      <div className="relative hidden min-h-[340px] overflow-hidden bg-[#F3F6FA] md:block md:h-[min(30vw,460px)]">
        <Image
          src={SKYLINE_SRC}
          alt={SKYLINE_ALT}
          fill
          priority
          sizes="100vw"
          className="object-cover object-[50%_55%]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/70 via-white/0 via-45% to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-b from-transparent via-page/60 to-page" />

        <div className="absolute inset-x-0 top-0 flex justify-center pt-10 lg:pt-12">
          <Link href="/" className="rounded-2xl" aria-label="Babi network – accueil">
            <Logo />
          </Link>
        </div>

        <div className="absolute inset-x-0 bottom-0 px-6 pb-8 text-center lg:pb-12">
          <h1 className="text-[42px] font-bold leading-[1.08] tracking-[-0.02em] text-navy lg:text-[56px]">
            L’agenda networking
          </h1>
          <p className="mt-2 text-[16px] text-ink-muted lg:text-[18px]">Abidjan • Prochains événements</p>
          <JoinButton className="mt-5 h-12 px-7 text-[16px]" side="top" />
        </div>
      </div>
    </header>
  );
}
