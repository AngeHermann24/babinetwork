'use client';

import { CalendarPlus, Copy, ExternalLink, Eye, EyeOff, Pencil, Search, Star, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState, useTransition } from 'react';
import { EmptyState } from '@/components/EmptyState';
import { useToast } from '@/components/Toast';
import { Badge } from '@/components/ui/Badge';
import { buttonClasses } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { formatAbidjan, formatTimeRange } from '@/lib/dates';
import { cn } from '@/lib/utils';
import type { EventWithOrganizer } from '@/types';
import { deleteEvent, duplicateEvent, setEventPublished } from './actions';

type Filter = 'all' | 'published' | 'draft' | 'past';
type Status = Exclude<Filter, 'all'>;

const FILTERS: Array<{ id: Filter; label: string }> = [
  { id: 'all', label: 'Tous' },
  { id: 'published', label: 'Publiés' },
  { id: 'draft', label: 'Brouillons' },
  { id: 'past', label: 'Passés' },
];

const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

function StatusBadge({ status, published }: { status: Status; published: boolean }) {
  if (status === 'published') return <Badge tone="green">Publié</Badge>;
  if (status === 'draft') return <Badge tone="gray">Brouillon</Badge>;
  return <Badge tone="amber">Passé{published ? '' : ' · brouillon'}</Badge>;
}

export function EventsTable({ events, now }: { events: EventWithOrganizer[]; now: string }) {
  const router = useRouter();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<EventWithOrganizer | null>(null);
  const [isPending, startTransition] = useTransition();

  const statusOf = useCallback(
    (event: EventWithOrganizer): Status =>
      Date.parse(event.end_at) < Date.parse(now) ? 'past' : event.is_published ? 'published' : 'draft',
    [now],
  );

  const counts = useMemo(() => {
    const result: Record<Filter, number> = { all: events.length, published: 0, draft: 0, past: 0 };
    for (const event of events) result[statusOf(event)] += 1;
    return result;
  }, [events, statusOf]);

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return events.filter((event) => {
      if (filter !== 'all' && statusOf(event) !== filter) return false;
      if (!q) return true;
      return normalize([event.title, event.location_name, event.organizer?.name, event.category].filter(Boolean).join(' ')).includes(q);
    });
  }, [events, filter, query, statusOf]);

  const run = (id: string, action: () => Promise<{ ok: boolean; error?: string }>, successMessage: string, after?: () => void) => {
    setPendingId(id);
    startTransition(async () => {
      const result = await action();
      setPendingId(null);
      if (!result.ok) {
        toast.error('Action impossible', result.error);
        return;
      }
      toast.success(successMessage);
      after?.();
      router.refresh();
    });
  };

  const onDuplicate = (event: EventWithOrganizer) => {
    setPendingId(event.id);
    startTransition(async () => {
      const result = await duplicateEvent(event.id);
      setPendingId(null);
      if (!result.ok) return toast.error('Duplication impossible', result.error);
      toast.success('Événement dupliqué', 'La copie a été créée en brouillon.');
      router.push(`/admin/evenements/${result.data.id}`);
    });
  };

  const renderActions = (event: EventWithOrganizer, busy: boolean) => (
    <div className="flex justify-end gap-1">
      <Link
        href={`/admin/evenements/${event.id}`}
        className={buttonClasses('ghost', 'icon')}
        aria-label={`Modifier « ${event.title} »`}
        title="Modifier"
      >
        <Pencil className="h-4 w-4" aria-hidden="true" />
      </Link>
      <button
        type="button"
        className={buttonClasses('ghost', 'icon')}
        onClick={() => onDuplicate(event)}
        disabled={busy}
        aria-label={`Dupliquer « ${event.title} »`}
        title="Dupliquer"
      >
        <Copy className="h-4 w-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        className={buttonClasses('ghost', 'icon')}
        onClick={() =>
          run(event.id, () => setEventPublished(event.id, !event.is_published), event.is_published ? 'Événement dépublié' : 'Événement publié')
        }
        disabled={busy}
        aria-label={`${event.is_published ? 'Dépublier' : 'Publier'} « ${event.title} »`}
        title={event.is_published ? 'Dépublier' : 'Publier'}
      >
        {event.is_published ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
      </button>
      {event.is_published && (
        <a
          href={`/evenements/${event.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClasses('ghost', 'icon')}
          aria-label={`Voir « ${event.title} » sur le site`}
          title="Voir sur le site"
        >
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
      )}
      <button
        type="button"
        className={buttonClasses('ghost', 'icon', 'hover:bg-red-50 hover:text-red-600')}
        onClick={() => setToDelete(event)}
        disabled={busy}
        aria-label={`Supprimer « ${event.title} »`}
        title="Supprimer"
      >
        <Trash2 className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );

  const subtitle = (event: EventWithOrganizer) => (
    <>
      {event.is_featured && <Star className="mr-1 inline h-3 w-3 fill-gold text-gold" aria-label="À la une" />}
      {event.location_name}
      {event.category ? ` · ${event.category}` : ''}
    </>
  );

  return (
    <div className="rounded-3xl bg-white shadow-card">
      <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un événement…"
            aria-label="Rechercher un événement"
            className="h-11 w-full rounded-full border border-gray-300 bg-white pl-10 pr-4 text-[14px] focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
          />
        </div>
        <div className="scrollbar-none -mx-1 flex gap-1 overflow-x-auto px-1" role="group" aria-label="Filtrer par statut">
          {FILTERS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
              className={cn(
                'flex h-9 shrink-0 items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold transition',
                filter === id ? 'bg-navy text-white' : 'text-ink-muted hover:bg-gray-100',
              )}
            >
              {label}
              <span className={cn('rounded-full px-1.5 text-[11px]', filter === id ? 'bg-white/20' : 'bg-gray-100')}>{counts[id]}</span>
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-5">
          <EmptyState
            title={events.length === 0 ? 'Aucun événement pour le moment' : 'Aucun résultat'}
            description={events.length === 0 ? 'Créez votre premier événement pour alimenter l’agenda.' : 'Modifiez votre recherche ou le filtre sélectionné.'}
          >
            {events.length === 0 && (
              <Link href="/admin/evenements/nouveau" className={buttonClasses('primary')}>
                <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                Créer un événement
              </Link>
            )}
          </EmptyState>
        </div>
      ) : (
        <>
          {/* Mobile : cartes */}
          <ul className="divide-y divide-gray-100 md:hidden">
            {filtered.map((event) => {
              const busy = isPending && pendingId === event.id;
              return (
                <li key={event.id} className={cn('p-4', busy && 'opacity-60')}>
                  <div className="flex items-start justify-between gap-3">
                    <Link href={`/admin/evenements/${event.id}`} className="font-semibold leading-snug text-navy hover:underline">
                      {event.title}
                    </Link>
                    <StatusBadge status={statusOf(event)} published={event.is_published} />
                  </div>
                  <p className="mt-1 text-[13px] text-ink">
                    {formatAbidjan(event.start_at, 'EEE d MMM yyyy')} · {formatTimeRange(event.start_at, event.end_at)}
                  </p>
                  <p className="truncate text-[12px] text-ink-muted">{subtitle(event)}</p>
                  {event.organizer && <p className="text-[12px] text-ink-muted">Organisé par {event.organizer.name}</p>}
                  <div className="mt-2 -mr-2">{renderActions(event, busy)}</div>
                </li>
              );
            })}
          </ul>

          {/* Desktop : tableau */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px] text-left text-[14px]">
              <caption className="sr-only">Liste des événements</caption>
              <thead className="text-[12px] font-semibold uppercase tracking-wide text-ink-muted">
                <tr className="border-b border-gray-100">
                  <th scope="col" className="px-5 py-3">Événement</th>
                  <th scope="col" className="px-3 py-3">Date</th>
                  <th scope="col" className="px-3 py-3">Organisateur</th>
                  <th scope="col" className="px-3 py-3">Statut</th>
                  <th scope="col" className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((event) => {
                  const busy = isPending && pendingId === event.id;
                  return (
                    <tr key={event.id} className={cn('border-b border-gray-50 transition last:border-0 hover:bg-page', busy && 'opacity-60')}>
                      <td className="max-w-[320px] px-5 py-3.5">
                        <Link href={`/admin/evenements/${event.id}`} className="font-semibold text-navy hover:underline">
                          {event.title}
                        </Link>
                        <p className="truncate text-[12px] text-ink-muted">{subtitle(event)}</p>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5">
                        <span className="block font-medium text-ink">{formatAbidjan(event.start_at, 'EEE d MMM yyyy')}</span>
                        <span className="text-[12px] text-ink-muted">{formatTimeRange(event.start_at, event.end_at)}</span>
                      </td>
                      <td className="px-3 py-3.5 text-ink-muted">{event.organizer?.name ?? '—'}</td>
                      <td className="px-3 py-3.5">
                        <StatusBadge status={statusOf(event)} published={event.is_published} />
                      </td>
                      <td className="px-5 py-3.5">{renderActions(event, busy)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title="Supprimer cet événement ?"
        description={`« ${toDelete?.title ?? ''} » et ses statistiques seront définitivement supprimés. Cette action est irréversible.`}
        loading={isPending && pendingId === toDelete?.id}
        onCancel={() => setToDelete(null)}
        onConfirm={() => toDelete && run(toDelete.id, () => deleteEvent(toDelete.id), 'Événement supprimé', () => setToDelete(null))}
      />
    </div>
  );
}
