'use client';

import { Ban, CircleCheck, Eye, Linkedin, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { EmptyState } from '@/components/EmptyState';
import { useToast } from '@/components/Toast';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Modal } from '@/components/ui/Modal';
import { formatAbidjan } from '@/lib/dates';
import { isHttpUrl } from '@/lib/utils';
import type { Member } from '@/types';
import { deleteMember, setMemberBlocked } from './actions';

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('');
}

function StatusBadge({ member }: { member: Member }) {
  if (member.is_blocked) {
    return <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-700">Bloqué</span>;
  }
  if (member.is_visible) {
    return <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">Visible</span>;
  }
  return <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-semibold text-ink-muted">Masqué</span>;
}

export function MembersManager({ members }: { members: Member[] }) {
  const router = useRouter();
  const toast = useToast();
  const [toDelete, setToDelete] = useState<Member | null>(null);
  const [detail, setDetail] = useState<Member | null>(null);
  const [isPending, startTransition] = useTransition();

  const toggleBlocked = (member: Member) => {
    startTransition(async () => {
      const result = await setMemberBlocked(member.id, !member.is_blocked);
      if (!result.ok) return toast.error('Action impossible', result.error);
      toast.success(member.is_blocked ? 'Membre débloqué' : 'Membre bloqué');
      router.refresh();
    });
  };

  const confirmDelete = () => {
    if (!toDelete) return;
    startTransition(async () => {
      const result = await deleteMember(toDelete.id);
      if (!result.ok) return toast.error('Suppression impossible', result.error);
      toast.success('Fiche membre supprimée');
      setToDelete(null);
      router.refresh();
    });
  };

  if (members.length === 0) {
    return <EmptyState title="Aucune fiche membre" description="Les fiches créées par les membres apparaîtront ici." />;
  }

  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {members.map((member) => {
          const subtitle = [member.role_title, member.company].filter(Boolean).join(' · ');
          return (
            <li key={member.id} className="flex items-center gap-4 rounded-3xl bg-white p-4 shadow-card">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gold/20 bg-cream">
                {member.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={member.photo_url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-[16px] font-bold text-gold" aria-hidden="true">
                    {initials(member.full_name)}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-navy">{member.full_name}</p>
                {subtitle && <p className="truncate text-[12px] text-ink-muted">{subtitle}</p>}
                <div className="mt-1.5 flex items-center gap-2">
                  <StatusBadge member={member} />
                  {member.linkedin_url && isHttpUrl(member.linkedin_url) && (
                    <a
                      href={member.linkedin_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-ink-muted transition hover:text-navy"
                      aria-label={`Profil LinkedIn de ${member.full_name} (ouvre un nouvel onglet)`}
                    >
                      <Linkedin className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setDetail(member)}
                  aria-label={`Voir la fiche de ${member.full_name}`}
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className={member.is_blocked ? 'text-emerald-600 hover:bg-emerald-50' : 'hover:bg-amber-50 hover:text-amber-700'}
                  onClick={() => toggleBlocked(member)}
                  disabled={isPending}
                  aria-label={member.is_blocked ? `Débloquer ${member.full_name}` : `Bloquer ${member.full_name}`}
                >
                  {member.is_blocked ? (
                    <CircleCheck className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Ban className="h-4 w-4" aria-hidden="true" />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="hover:bg-red-50 hover:text-red-600"
                  onClick={() => setToDelete(member)}
                  aria-label={`Supprimer la fiche de ${member.full_name}`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </li>
          );
        })}
      </ul>

      <Modal open={detail !== null} onClose={() => setDetail(null)} title={detail?.full_name ?? ''} description="Fiche membre complète">
        {detail && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gold/20 bg-cream">
                {detail.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={detail.photo_url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-[18px] font-bold text-gold" aria-hidden="true">
                    {initials(detail.full_name)}
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-navy">{detail.full_name}</p>
                {[detail.role_title, detail.company].filter(Boolean).join(' · ') && (
                  <p className="text-[13px] text-ink-muted">
                    {[detail.role_title, detail.company].filter(Boolean).join(' · ')}
                  </p>
                )}
                <div className="mt-1">
                  <StatusBadge member={detail} />
                </div>
              </div>
            </div>

            <dl className="space-y-3 rounded-2xl bg-cream p-4 text-[14px]">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Poste</dt>
                <dd className="text-navy">{detail.role_title ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Entreprise</dt>
                <dd className="text-navy">{detail.company ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Bio</dt>
                <dd className="whitespace-pre-line text-navy">{detail.bio ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">LinkedIn</dt>
                <dd>
                  {detail.linkedin_url && isHttpUrl(detail.linkedin_url) ? (
                    <a
                      href={detail.linkedin_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 break-all text-navy underline decoration-gold/60 underline-offset-2 hover:decoration-gold"
                    >
                      <Linkedin className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {detail.linkedin_url}
                    </a>
                  ) : (
                    <span className="text-navy">—</span>
                  )}
                </dd>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Créée le</dt>
                  <dd className="text-navy">{formatAbidjan(detail.created_at, 'd MMM yyyy HH:mm')}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Modifiée le</dt>
                  <dd className="text-navy">{formatAbidjan(detail.updated_at, 'd MMM yyyy HH:mm')}</dd>
                </div>
              </div>
            </dl>

            <div className="flex justify-end gap-3">
              <Button
                variant="secondary"
                onClick={() => {
                  toggleBlocked(detail);
                  setDetail(null);
                }}
                disabled={isPending}
              >
                {detail.is_blocked ? 'Débloquer' : 'Bloquer'}
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  setToDelete(detail);
                  setDetail(null);
                }}
              >
                Supprimer
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={toDelete !== null}
        title="Supprimer cette fiche membre ?"
        description={`La fiche de « ${toDelete?.full_name ?? ''} » sera retirée de l’annuaire. Le membre pourra la recréer depuis son espace.`}
        loading={isPending}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />
    </>
  );
}
