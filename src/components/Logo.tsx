import { cn } from '@/lib/utils';

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="bn-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#D4A017" />
          <stop offset="100%" stopColor="#B8860B" />
        </linearGradient>
      </defs>
      {/* "B" bleu marine */}
      <path
        fill="#1E3A6E"
        fillRule="evenodd"
        d="M14 4h21.5C46 4 53 10 53 19c0 5.2-2.6 9.4-6.8 11.7C52 32.8 56 37.8 56 44.5 56 54.3 48.6 60 37.5 60H14V4Zm11 10v12.5h9.8c4.3 0 6.9-2.4 6.9-6.3S39.1 14 34.8 14H25Zm0 22.5V50h11c4.9 0 7.8-2.6 7.8-6.8s-2.9-6.7-7.8-6.7H25Z"
      />
      {/* Barre gauche dorée */}
      <rect x="14" y="4" width="6" height="22" rx="1" fill="url(#bn-gold)" />
      {/* Petits personnages dorés */}
      <g fill="url(#bn-gold)" stroke="#FFFFFF" strokeWidth="1.6">
        <circle cx="21" cy="36" r="4" />
        <path d="M14.5 60v-10.5a6.5 6.5 0 0 1 13 0V60Z" />
        <circle cx="31.5" cy="40" r="3.4" />
        <path d="M26 60v-8.6a5.5 5.5 0 0 1 11 0V60Z" />
        <circle cx="41" cy="44" r="2.9" />
        <path d="M36.5 60v-6.8a4.5 4.5 0 0 1 9 0V60Z" />
      </g>
    </svg>
  );
}

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span
      className={cn('inline-flex items-center', compact ? 'flex-row gap-2' : 'flex-col gap-0.5', className)}
      aria-label="Babi network"
      role="img"
    >
      <LogoMark className={compact ? 'h-8 w-8' : 'h-[54px] w-[54px]'} />
      <span
        className={cn('font-semibold tracking-tight', compact ? 'text-[17px]' : 'text-[23px] leading-none')}
        aria-hidden="true"
      >
        <span className="text-navy">Babi</span> <span className="text-gold">network</span>
      </span>
    </span>
  );
}
