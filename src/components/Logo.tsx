import Image from 'next/image';
import { cn } from '@/lib/utils';

const LOGO_SRC = '/images/logo.png'; // Logo complet : B + « Babi network » + baseline (977 × 717)
const MARK_SRC = '/images/logo-mark.png'; // Pictogramme « B » seul (365 × 457)
const LOGO_H_SRC = '/images/logo-horizontal.png'; // Lockup horizontal : B + texte + baseline (981 × 296)

export function LogoMark({ className }: { className?: string }) {
  return <Image src={MARK_SRC} alt="" width={365} height={457} className={cn('h-8 w-auto', className)} aria-hidden="true" />;
}

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  if (compact) {
    return (
      <span className={cn('inline-flex items-center', className)} aria-label="Babi network" role="img">
        <Image src={LOGO_H_SRC} alt="" width={981} height={296} className="h-12 w-auto" aria-hidden="true" />
      </span>
    );
  }

  return (
    <span className={cn('inline-flex items-center', className)} role="img" aria-label="Babi network">
      <Image src={LOGO_SRC} alt="Babi network" width={977} height={717} className="h-[120px] w-auto" priority />
    </span>
  );
}
