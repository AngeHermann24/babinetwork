import { CalendarPlus, MousePointerClick, Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ProviderChart, TopEventsChart } from '@/components/admin/Charts';
import { PageHeader } from '@/components/admin/PageHeader';
import { StatsCards } from '@/components/admin/StatsCards';
import { DateBadge } from '@/components/DateBadge';
import { buttonClasses } from '@/components/ui/Button';
import { requireStaff } from '@/lib/auth';
import { getPrisma } from '@/lib/prisma';
import type { EventClickStat } from '@/types';

export const metadata: Metadata = { title: 'Tableau de bord' };

export default async function DashboardPage({ searchParams }: { searchParams: { error?: string } }) {
  await requireStaff();
  const prisma = getPrisma();
  if (!prisma) throw new Error('Base de données non configurée (DATABASE_URL).');
  const now = new Date();

  const [eventCounts, providerCounts, byCalendar, byRegistration] = await Promise.all([
    prisma.event.groupBy({ by: ['is_published'], where: { end_at: { gte: now } }, _count: { _all: true } }),
    prisma.calendarClick.groupBy({ by: ['provider'], _count: { _all: true } }),
    prisma.calendarClick.groupBy({ by: ['event_id'], _count: { _all: true } }),
    prisma.registrationClick.groupBy({ by: ['event_id'], _count: { _all: true } }),
  ]);

  const upcoming = eventCounts.find((g) => g.is_published)?._count._all ?? 0;
  const drafts = eventCounts.find((g) => !g.is_published)?._count._all ?? 0;
  const providerCount = (provider: string) => providerCounts.find((g) => g.provider === provider)?._count._all ?? 0;
  const google = providerCount('google');
  const apple = providerCount('apple');
  const outlook = providerCount('outlook');
  const calendarTotal = providerCounts.reduce((sum, g) => sum + g._count._all, 0);
  const registrationTotal = byRegistration.reduce((sum, g) => sum + g._count._all, 0);

  const calendarByEvent = new Map(byCalendar.map((g) => [g.event_id, g._count._all]));
  const registrationByEvent = new Map(byRegistration.map((g) => [g.event_id, g._count._all]));
  const eventIds = [...new Set([...calendarByEvent.keys(), ...registrationByEvent.keys()])];
  const topSource =
    eventIds.length > 0
      ? await prisma.event.findMany({
          where: { id: { in: eventIds } },
          select: { id: true, title: true, slug: true, start_at: true },
        })
      : [];

  const topEvents: EventClickStat[] = topSource
    .map((e) => {
      const calendar_count = calendarByEvent.get(e.id) ?? 0;
      const registration_count = registrationByEvent.get(e.id) ?? 0;
      return {
        event_id: e.id,
        title: e.title,
        slug: e.slug,
        start_at: e.start_at.toISOString(),
        calendar_count,
        registration_count,
        total: calendar_count + registration_count,
      };
    })
    .sort((a, b) => b.total - a.total || a.start_at.localeCompare(b.start_at))
    .slice(0, 5);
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
        upcoming={upcoming}
        drafts={drafts}
        calendarAdds={calendarTotal}
        registrationClicks={registrationTotal}
      />

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <section className="rounded-3xl bg-white p-5 shadow-card sm:p-6" aria-labelledby="providers-title">
          <h2 id="providers-title" className="text-[16px] font-bold text-navy">
            Répartition des agendas
          </h2>
          <p className="mb-5 mt-0.5 text-[13px] text-ink-muted">Applications choisies par les visiteurs.</p>
          <ProviderChart data={{ google, apple, outlook }} />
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
