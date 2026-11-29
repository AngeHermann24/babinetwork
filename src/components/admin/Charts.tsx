'use client';

import { Bar, BarChart, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AppleCalendarLogo, GoogleCalendarLogo, OutlookLogo } from '@/components/icons/CalendarLogos';
import type { CalendarProvider } from '@/types';

const PROVIDERS: Record<CalendarProvider, { label: string; color: string; Logo: (p: { className?: string }) => JSX.Element }> = {
  google: { label: 'Google Agenda', color: '#4285F4', Logo: GoogleCalendarLogo },
  apple: { label: 'Calendrier (Apple)', color: '#B8860B', Logo: AppleCalendarLogo },
  outlook: { label: 'Outlook', color: '#1E3A6E', Logo: OutlookLogo },
};

const numberFormat = new Intl.NumberFormat('fr-FR');

export function ProviderChart({ data }: { data: Record<CalendarProvider, number> }) {
  const entries = (Object.keys(PROVIDERS) as CalendarProvider[]).map((id) => ({ id, name: PROVIDERS[id].label, value: data[id] }));
  const total = entries.reduce((sum, e) => sum + e.value, 0);

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div className="relative h-44 w-44 shrink-0" role="img" aria-label={`Répartition des ajouts : ${entries.map((e) => `${e.name} ${e.value}`).join(', ')}`}>
        {total > 0 ? (
          <ResponsiveContainer>
            <PieChart>
              <Pie data={entries} dataKey="value" nameKey="name" innerRadius="64%" outerRadius="100%" paddingAngle={2} stroke="none">
                {entries.map((e) => (
                  <Cell key={e.id} fill={PROVIDERS[e.id].color} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => numberFormat.format(value)} />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full w-full rounded-full border-[18px] border-gray-100" />
        )}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[26px] font-bold leading-none text-navy">{numberFormat.format(total)}</span>
          <span className="mt-1 text-[11px] text-ink-muted">ajouts</span>
        </div>
      </div>
      <ul className="w-full min-w-0 space-y-3 sm:flex-1">
        {entries.map(({ id, name, value }) => {
          const { Logo, color } = PROVIDERS[id];
          const percent = total ? Math.round((value / total) * 100) : 0;
          return (
            <li key={id}>
              <div className="flex items-center gap-3">
                <Logo className="h-7 w-7 shrink-0" />
                <span className="flex-1 text-[14px] font-medium text-ink">{name}</span>
                <span className="text-[14px] font-semibold text-navy">{numberFormat.format(value)}</span>
                <span className="w-10 text-right text-[12px] text-ink-muted">{percent} %</span>
              </div>
              <div className="ml-10 mt-1.5 h-1.5 overflow-hidden rounded-full bg-gray-100">
                <div className="h-full rounded-full" style={{ width: `${percent}%`, backgroundColor: color }} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function TopEventsChart({ data }: { data: Array<{ title: string; calendar: number; registration: number }> }) {
  const chartData = data.map((d) => ({ ...d, label: d.title.length > 22 ? `${d.title.slice(0, 21)}…` : d.title }));

  return (
    <div className="h-64 w-full" role="img" aria-label="Graphique des 5 événements les plus populaires">
      <ResponsiveContainer>
        <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 12, bottom: 0, left: 0 }} barSize={14}>
          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="label" width={150} tick={{ fontSize: 12, fill: '#1F2937' }} axisLine={false} tickLine={false} />
          <Tooltip
            cursor={{ fill: '#FBF3E0' }}
            labelFormatter={(_, payload) => payload?.[0]?.payload?.title ?? ''}
            formatter={(value: number, name: string) => [numberFormat.format(value), name]}
          />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="calendar" name="Ajouts à l’agenda" stackId="a" fill="#B8860B" radius={[0, 0, 0, 0]} />
          <Bar dataKey="registration" name="Clics « S’inscrire »" stackId="a" fill="#1E3A6E" radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
