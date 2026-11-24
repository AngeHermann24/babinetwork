import { CalendarX2 } from 'lucide-react';

export function EmptyState({
  title = 'Aucun événement à venir pour le moment',
  description = 'Revenez bientôt : de nouvelles rencontres networking sont en préparation à Abidjan.',
  children,
}: {
  title?: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl bg-cream px-6 py-10 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-gold shadow-soft">
        <CalendarX2 className="h-7 w-7" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-[17px] font-semibold text-navy">{title}</h2>
      <p className="mx-auto mt-2 max-w-[280px] text-[14px] leading-relaxed text-ink-muted">{description}</p>
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}
