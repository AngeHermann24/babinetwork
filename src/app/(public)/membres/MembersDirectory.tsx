'use client';

import { Linkedin } from 'lucide-react';
import { useState } from 'react';
import { MemberCard } from '@/components/MemberCard';
import { Modal } from '@/components/ui/Modal';
import { isHttpUrl } from '@/lib/utils';
import type { PublicMember } from '@/types';

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('');
}

export function MembersDirectory({ members }: { members: PublicMember[] }) {
  const [selected, setSelected] = useState<PublicMember | null>(null);
  const linkedinUrl = selected?.linkedin_url && isHttpUrl(selected.linkedin_url) ? selected.linkedin_url : null;
  const subtitle = selected ? [selected.role_title, selected.company].filter(Boolean).join(' · ') : '';

  return (
    <>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 md:mt-12 lg:grid-cols-3" aria-label="Membres">
        {members.map((member) => (
          <li key={member.id} className="flex">
            <div
              role="button"
              tabIndex={0}
              className="flex flex-1 cursor-pointer rounded-3xl text-left transition hover:shadow-sheet focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
              onClick={(event) => {
                if ((event.target as HTMLElement).closest('a')) return;
                setSelected(member);
              }}
              onKeyDown={(event) => {
                if ((event.target as HTMLElement).closest('a')) return;
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setSelected(member);
                }
              }}
              aria-label={`Voir la fiche de ${member.full_name}`}
            >
              <MemberCard member={member} />
            </div>
          </li>
        ))}
      </ul>

      <Modal
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.full_name ?? ''}
        description={subtitle || undefined}
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              {selected.photo_url && isHttpUrl(selected.photo_url) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={selected.photo_url}
                  alt={`Photo de ${selected.full_name}`}
                  className="h-20 w-20 shrink-0 rounded-full border border-gold/15 object-cover"
                />
              ) : (
                <span
                  className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-gold/20 bg-cream text-[24px] font-bold text-gold"
                  aria-hidden="true"
                >
                  {initials(selected.full_name)}
                </span>
              )}
              <div className="min-w-0">
                <p className="text-[17px] font-bold leading-snug text-navy">{selected.full_name}</p>
                {subtitle && <p className="mt-1 text-[14px] leading-snug text-ink-muted">{subtitle}</p>}
              </div>
            </div>

            {selected.bio && <p className="whitespace-pre-line text-[14.5px] leading-relaxed text-ink">{selected.bio}</p>}

            {linkedinUrl && (
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-full border border-gray-300 px-5 text-[14px] font-semibold text-navy transition hover:border-gold/60 hover:bg-gold-50"
              >
                <Linkedin className="h-4 w-4" aria-hidden="true" />
                Voir le profil LinkedIn
              </a>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
