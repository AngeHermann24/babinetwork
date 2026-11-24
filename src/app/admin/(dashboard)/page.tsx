import { CalendarPlus, MousePointerClick, Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ProviderChart, TopEventsChart } from '@/components/admin/Charts';
import { PageHeader } from '@/components/admin/PageHeader';
import { StatsCards } from '@/components/admin/StatsCards';
import { DateBadge } from '@/components/DateBadge';
import { buttonClasses } from '@/components/ui/Button';
import { requireStaff } from '@/lib/auth';
import type { CalendarProvider, EventClickStat } from '@/types';

export const metadata: Metadata = { title: 'Tableau de bord' };

export default async function DashboardPage({ searchParams }: { searchParams: { error?: string } }) {
  const { supabase } = await requireStaff();
  const now = new Date().toISOString();

  const countProvider = (provider: CalendarProvider) =>
    supabase.from('calendar_clicks').select('id', { count: 'exact', head: true }).eq('provider', provider);

  const [upcoming, drafts, calendarTotal, registrationTotal, google, apple, outlook, top] = await Promise.all([
    supabase.from('events').select('id', { count: 'exact', head: true }).eq('is_published', true).gte('end_at', now),
    supabase.from('events').select('id', { count: 'exact', head: true }).eq('is_published', false).gte('end_at', now),
    supabase.from('calendar_clicks').select('id', { count: 'exact', head: true }),
    supabase.from('registration_clicks').select('id', { count: 'exact', head: true }),
    countProvider('google'),
    countProvider('apple'),
    countProvider('outlook'),
    supabase.rpc('event_click_stats', { limit_count: 5 }),
  ]);

  const failed = [upcoming, drafts, calendarTotal, registrationTotal, google, apple, outlook, top].find((r) => r.error);
  if (failed?.error) throw new Error(failed.error.message);

  const topEvents = ((top.data ?? []) as EventClickStat[]).map((e) => ({
    ...e,
    calendar_count: Number(e.calendar_count),
    registration_count: Number(e.registration_count),
    total: Number(e.total),
  }));
  const hasActivity = topEvents.some((e) => e.total > 0);

  return (
    <>
      <PageHeader
        title="Tableau de bord"
        description="Vue d’ensemble de l’agenda et de l’engagement des visiteurs."
        actions={
          <Link href="/admin/evenements/nouveau" className={buttonClasses('primary')}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Nouvel événement
          </Link>
        }
      />

      {searchParams.error === 'admin-only' && (
        <p className="mb-6 rounded-2xl bg-amber-50 p-4 text-[14px] text-amber-800" role="alert">
          Cette section est réservée aux administrateurs.
        </p>
      )}

      <StatsCards
        upcoming={upcoming.count ?? 0}
        drafts={drafts.count ?? 0}
        calendarAdds={calendarTotal.count ?? 0}
        registrationClicks={registrationTotal.count ?? 0}
      />

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <section className="rounded-3xl bg-white p-5 shadow-card sm:p-6" aria-labelledby="providers-title">
          <h2 id="providers-title" className="text-[16px] font-bold text-navy">
            Répartition des agendas
          </h2>
          <p className="mb-5 mt-0.5 text-[13px] text-ink-muted">Applications choisies par les visiteurs.</p>
          <ProviderChart data={{ google: google.count ?? 0, apple: apple.count ?? 0, outlook: outlook.count ?? 0 }} />
        </section>

        <section className="rounded-3xl bg-white p-5 shadow-card sm:p-6" aria-labelledby="top-title">
          <h2 id="top-title" className="text-[16px] font-bold text-navy">
            Top 5 des événements
          </h2>
          <p className="mb-5 mt-0.5 text-[13px] text-ink-muted">Classés par ajouts à l’agenda + clics d’inscription.</p>
          {hasActivity ? (
            <TopEventsChart
              data={topEvents.map((e) => ({ title: e.title, calendar: e.calendar_count, registration: e.registration_count }))}
            />
          ) : (
            <p className="rounded-2xl bg-cream p-6 text-center text-[14px] text-ink-muted">
              Aucune interaction enregistrée pour le moment.
            </p>
          )}
        </section>
      </div>

      {topEvents.length > 0 && (
        <ol className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5" aria-label="Top 5 des événements">
          {topEvents.map((e, index) => (
            <li key={e.event_id} className="relative flex flex-col rounded-3xl bg-white p-4 shadow-card">
              <span className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-navy text-[12px] font-bold text-white">
                {index + 1}
              </span>
              <DateBadge date={e.start_at} className="w-[64px] [&>span:nth-child(3)]:text-[30px]" />
              <Link href={`/admin/evenements/${e.event_id}`} className="mt-3 line-clamp-2 font-semibold leading-snug text-navy hover:underline">
                {e.title}
              </Link>
              <dl className="mt-auto flex gap-4 pt-3 text-[13px]">
                <div className="flex items-center gap-1.5" title="Ajouts à l’agenda">
                  <dt>
                    <CalendarPlus className="h-4 w-4 text-gold" aria-label="Ajouts à l’agenda" />
                  </dt>
                  <dd className="font-semibold text-ink">{e.calendar_count}</dd>
                </div>
                <div className="flex items-center gap-1.5" title="Clics « S’inscrire »">
                  <dt>
                    <MousePointerClick className="h-4 w-4 text-navy" aria-label="Clics « S’inscrire »" />
                  </dt>
                  <dd className="font-semibold text-ink">{e.registration_count}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
