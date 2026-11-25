import Image from 'next/image';
import { cn } from '@/lib/utils';

const LOGO_SRC = '/images/logo.png'; // Logo complet : B + « Babi network » + baseline (977 × 717)
const MARK_SRC = '/images/logo-mark.png'; // Pictogramme « B » seul (365 × 457)

export function LogoMark({ className }: { className?: string }) {
  return <Image src={MARK_SRC} alt="" width={365} height={457} className={cn('h-8 w-auto', className)} aria-hidden="true" />;
}

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  if (compact) {
    return (
      <span className={cn('inline-flex flex-row items-center gap-2', className)} aria-label="Babi network" role="img">
        <LogoMark />
        <span className="text-[17px] font-semibold tracking-tight" aria-hidden="true">
          <span className="text-navy">Babi</span> <span className="text-gold">network</span>
        </span>
      </span>
    );
  }

  return (
    <span className={cn('inline-flex items-center', className)} role="img" aria-label="Babi network">
      <Image src={LOGO_SRC} alt="Babi network" width={977} height={717} className="h-[104px] w-auto" priority />
    </span>
  );
}
