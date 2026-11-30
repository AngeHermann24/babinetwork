import { Facebook, Instagram, Linkedin, Music2 } from 'lucide-react';
import { SOCIAL_FACEBOOK, SOCIAL_INSTAGRAM, SOCIAL_LINKEDIN, SOCIAL_TIKTOK } from '@/lib/socials';
import { cn } from '@/lib/utils';

const SOCIALS = [
  { label: 'LinkedIn', href: SOCIAL_LINKEDIN, Icon: Linkedin },
  { label: 'Facebook', href: SOCIAL_FACEBOOK, Icon: Facebook },
  { label: 'Instagram', href: SOCIAL_INSTAGRAM, Icon: Instagram },
  { label: 'TikTok', href: SOCIAL_TIKTOK, Icon: Music2 },
];

/** Rangée d'icônes vers les réseaux sociaux (nouvel onglet). */
export function SocialLinks({
  className,
  iconClassName,
  linkClassName,
}: {
  className?: string;
  iconClassName?: string;
  linkClassName?: string;
}) {
  return (
    <ul className={cn('flex items-center gap-1', className)} aria-label="Nos réseaux sociaux">
      {SOCIALS.map(({ label, href, Icon }) => (
        <li key={href}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              'flex h-9 w-9 items-center justify-center rounded-full text-ink-muted transition hover:bg-cream hover:text-gold',
              linkClassName
            )}
            aria-label={`${label} (ouvre un nouvel onglet)`}
          >
            <Icon className={cn('h-[18px] w-[18px]', iconClassName)} aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}
