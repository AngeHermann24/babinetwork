'use client';

import { Download, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { EmptyState } from '@/components/EmptyState';
import { useToast } from '@/components/Toast';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { formatAbidjan } from '@/lib/dates';
import type { NewsletterSubscriber } from '@/types';
import { deleteSubscriber } from './actions';

const csvEscape = (value: string) => `"${value.replace(/"/g, '""')}"`;

/** Télécharge la liste des inscrits au format CSV (séparateur « ; », compatible Excel). */
function exportCsv(subscribers: NewsletterSubscriber[]) {
  const rows = [
    ['Nom', 'Entreprise', 'E-mail', 'Inscrit le'],
    ...subscribers.map((s) => [
      s.full_name ?? '',
      s.company ?? '',
      s.email,
      formatAbidjan(s.created_at, 'dd/MM/yyyy HH:mm'),
    ]),
  ];
  const csv = `\uFEFF${rows.map((row) => row.map(csvEscape).join(';')).join('\r\n')}`;
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `liste-de-diffusion-${formatAbidjan(new Date(), 'yyyy-MM-dd')}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function NewsletterManager({ subscribers }: { subscribers: NewsletterSubscriber[] }) {
  const router = useRouter();
  const toast = useToast();
  const [toDelete, setToDelete] = useState<NewsletterSubscriber | null>(null);
  const [isPending, startTransition] = useTransition();

  const confirmDelete = () => {
    if (!toDelete) return;
    startTransition(async () => {
      const result = await deleteSubscriber(toDelete.id);
      if (!result.ok) return toast.error('Suppression impossible', result.error);
      toast.success('Inscription supprimée');
      setToDelete(null);
      router.refresh();
    });
  };

  return (
    <>
      {subscribers.length > 0 && (
        <div className="mb-4 flex items-center justify-between gap-4">
          <p className="text-[14px] text-ink-muted">
            {subscribers.length} inscrit{subscribers.length > 1 ? 's' : ''}
          </p>
          <Button variant="secondary" size="sm" onClick={() => exportCsv(subscribers)}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Exporter en CSV
          </Button>
        </div>
      )}

      {subscribers.length === 0 ? (
        <EmptyState
          title="Aucun inscrit pour le moment"
          description="Les inscriptions à la liste de diffusion apparaîtront ici."
        />
      ) : (
        <ul className="space-y-3">
          {subscribers.map((subscriber) => (
            <li key={subscriber.id} className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-card">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-navy">{subscriber.full_name || '—'}</p>
                <p className="truncate text-[13px] text-ink">
                  {subscriber.email}
                  {subscriber.company && <span className="text-ink-muted"> · {subscriber.company}</span>}
                </p>
              </div>
              <p className="hidden shrink-0 text-[12px] text-ink-muted sm:block">
                {formatAbidjan(subscriber.created_at, 'd MMM yyyy')}
              </p>
              <Button
                variant="ghost"
                size="icon"
                className="hover:bg-red-50 hover:text-red-600"
                onClick={() => setToDelete(subscriber)}
                aria-label={`Retirer ${subscriber.email} de la liste de diffusion`}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title="Retirer cette inscription ?"
        description={`${toDelete?.email ?? ''} ne recevra plus les communications de la liste de diffusion.`}
        loading={isPending}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />
    </>
  );
}
