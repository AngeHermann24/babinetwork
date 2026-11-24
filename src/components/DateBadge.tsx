import { formatLongDate, getDateBadgeParts } from '@/lib/dates';
import { cn } from '@/lib/utils';

export function DateBadge({ date, className }: { date: string; className?: string }) {
  const { weekday, day, month } = getDateBadgeParts(date);

  return (
    <div
      className={cn(
        'flex w-[78px] shrink-0 flex-col items-center self-start overflow-hidden rounded-2xl border-2 border-gold bg-white shadow-[0_6px_14px_-8px_rgba(184,134,11,0.6)]',
        className,
      )}
    >
      <span className="sr-only">{formatLongDate(date)}</span>
      <span aria-hidden="true" className="w-full bg-gold-gradient py-[3px] text-center text-[15px] font-semibold tracking-wide text-white">
        {weekday}
      </span>
      <span aria-hidden="true" className="mt-1.5 text-[38px] font-bold leading-none text-navy">
        {day}
      </span>
      <span aria-hidden="true" className="mb-2 mt-1 text-[16px] font-bold leading-none tracking-wide text-navy">
        {month}
      </span>
    </div>
  );
}
