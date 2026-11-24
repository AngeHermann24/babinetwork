import { cn } from '@/lib/utils';

const tones = {
  green: 'bg-green-50 text-green-700 ring-green-600/20',
  gray: 'bg-gray-100 text-gray-600 ring-gray-500/20',
  amber: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  gold: 'bg-cream text-gold-700 ring-gold/30',
  navy: 'bg-navy-50 text-navy ring-navy/20',
};

export function Badge({ tone = 'gray', children, className }: { tone?: keyof typeof tones; children: React.ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[12px] font-semibold ring-1 ring-inset', tones[tone], className)}>
      {children}
    </span>
  );
}
