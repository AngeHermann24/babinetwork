'use client';

import { ChevronDown, Facebook, Instagram, Linkedin, MessageCircle, Music2, UsersRound } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

const SOCIALS = [
  { label: 'WhatsApp', href: 'https://chat.whatsapp.com/GbsKQ5Ky0MmK0pWT713CKt', Icon: MessageCircle },
  { label: 'Instagram', href: 'https://www.instagram.com/babi.network/', Icon: Instagram },
  { label: 'TikTok', href: 'https://www.tiktok.com/@babi.network', Icon: Music2 },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/babi-network', Icon: Linkedin },
  { label: 'Facebook', href: 'https://facebook.com/babi.network225', Icon: Facebook },
];

interface JoinButtonProps {
  className?: string;
  /** Où s'ouvre le menu : 'end' pour la navigation, 'center' sous le bouton. */
  align?: 'center' | 'end';
  /** 'top' quand le bouton est près du bas d'un conteneur masqué (bannière ordinateur). */
  side?: 'top' | 'bottom';
}

/** Bouton « Nous rejoindre » : menu déroulant vers les réseaux sociaux. */
export function JoinButton({ className, align = 'center', side = 'bottom' }: JoinButtonProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative inline-flex">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-full bg-gold-gradient font-semibold text-white shadow-gold transition hover:brightness-105 active:scale-[0.98]',
          className,
        )}
      >
        <UsersRound className="h-5 w-5" strokeWidth={2.1} aria-hidden="true" />
        Nous rejoindre
        <ChevronDown className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} aria-hidden="true" />
      </button>

      {open && (
        <ul
          role="menu"
          aria-label="Nos réseaux sociaux"
          className={cn(
            'absolute z-40 w-52 overflow-hidden rounded-2xl border border-gold/15 bg-white py-1.5 shadow-card',
            side === 'bottom' ? 'top-full mt-2' : 'bottom-full mb-2',
            align === 'center' ? 'left-1/2 -translate-x-1/2' : 'right-0',
          )}
        >
          {SOCIALS.map(({ label, href, Icon }) => (
            <li key={href}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-4 py-2.5 text-[14px] font-medium text-ink transition hover:bg-cream"
                aria-label={`${label} (ouvre un nouvel onglet)`}
              >
                <Icon className="h-[18px] w-[18px] text-gold" aria-hidden="true" />
                {label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
