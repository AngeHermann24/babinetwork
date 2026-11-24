import { Linkedin } from 'lucide-react';
import Image from 'next/image';
import { cn, isHttpUrl } from '@/lib/utils';
import type { PublicMember } from '@/types';

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('');
}

function MemberPhoto({ member, size }: { member: PublicMember; size: 'sm' | 'md' }) {
  const box = size === 'sm' ? 'h-14 w-14 text-[18px]' : 'h-20 w-20 text-[24px]';
  const px = size === 'sm' ? 56 : 80;
  if (member.photo_url && isHttpUrl(member.photo_url)) {
    return (
      <Image
        src={member.photo_url}
        alt={`Photo de ${member.full_name}`}
        width={px}
        height={px}
        className={cn('shrink-0 rounded-full border border-gold/15 object-cover', box)}
      />
    );
  }
  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full border border-gold/20 bg-cream font-bold text-gold',
        box,
      )}
      aria-hidden="true"
    >
      {initials(member.full_name)}
    </span>
  );
}

interface MemberCardProps {
  member: PublicMember;
  /** Version compacte : sans bio, pour l'aperçu de la page d'accueil. */
  compact?: boolean;
}

export function MemberCard({ member, compact = false }: MemberCardProps) {
  const linkedinUrl = member.linkedin_url && isHttpUrl(member.linkedin_url) ? member.linkedin_url : null;
  const subtitle = [member.role_title, member.company].filter(Boolean).join(' · ');

  return (
    <article className={cn('flex rounded-3xl bg-white shadow-card', compact ? 'items-center gap-4 p-4' : 'flex-col p-5')}>
      {compact ? (
        <>
          <MemberPhoto member={member} size="sm" />
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-[15px] font-bold text-navy">{member.full_name}</h3>
            {subtitle && <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-ink-muted">{subtitle}</p>}
          </div>
          {linkedinUrl && (
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-navy transition hover:bg-cream"
              aria-label={`Profil LinkedIn de ${member.full_name} (ouvre un nouvel onglet)`}
            >
              <Linkedin className="h-5 w-5" aria-hidden="true" />
            </a>
          )}
        </>
      ) : (
        <>
          <div className="flex items-center gap-4">
            <MemberPhoto member={member} size="md" />
            <div className="min-w-0 flex-1">
              <h3 className="text-[17px] font-bold leading-snug text-navy">{member.full_name}</h3>
              {subtitle && <p className="mt-1 text-[14px] leading-snug text-ink-muted">{subtitle}</p>}
            </div>
          </div>
          {member.bio && <p className="mt-4 line-clamp-4 text-[14px] leading-[1.55] text-ink">{member.bio}</p>}
          {linkedinUrl && (
            <div className="mt-auto pt-4">
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-2 rounded-full border border-gray-300 px-4 text-[13px] font-semibold text-navy transition hover:border-gold/60 hover:bg-gold-50"
                aria-label={`Profil LinkedIn de ${member.full_name} (ouvre un nouvel onglet)`}
              >
                <Linkedin className="h-4 w-4" aria-hidden="true" />
                LinkedIn
              </a>
            </div>
          )}
        </>
      )}
    </article>
  );
}
