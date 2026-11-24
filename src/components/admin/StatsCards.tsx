import { CalendarCheck2, CalendarPlus, FileEdit, MousePointerClick } from 'lucide-react';

const numberFormat = new Intl.NumberFormat('fr-FR');

interface StatsCardsProps {
  upcoming: number;
  calendarAdds: number;
  registrationClicks: number;
  drafts: number;
}

export function StatsCards({ upcoming, calendarAdds, registrationClicks, drafts }: StatsCardsProps) {
  const cards = [
    { label: 'Événements à venir', value: upcoming, hint: 'Publiés et non terminés', Icon: CalendarCheck2 },
    { label: 'Ajouts à l’agenda', value: calendarAdds, hint: 'Google, Apple et Outlook', Icon: CalendarPlus },
    { label: 'Clics « S’inscrire »', value: registrationClicks, hint: 'Vers les liens d’inscription', Icon: MousePointerClick },
    { label: 'Brouillons', value: drafts, hint: 'À venir, non publiés', Icon: FileEdit },
  ];

  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ label, value, hint, Icon }) => (
        <li key={label} className="rounded-3xl bg-white p-5 shadow-card">
          <div className="flex items-start justify-between gap-3">
            <p className="text-[13px] font-medium text-ink-muted">{label}</p>
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cream text-gold">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-[32px] font-bold leading-none text-navy">{numberFormat.format(value)}</p>
          <p className="mt-2 text-[12px] text-ink-muted">{hint}</p>
        </li>
      ))}
    </ul>
  );
}
