'use client';

import { Share2 } from 'lucide-react';
import { useToast } from '@/components/Toast';
import { cn } from '@/lib/utils';

interface ShareButtonProps {
  title: string;
  text: string;
  url: string;
  variant?: 'icon' | 'full';
  className?: string;
}

async function copyToClipboard(value: string) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(value);
  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  textarea.remove();
}

export function ShareButton({ title, text, url, variant = 'full', className }: ShareButtonProps) {
  const { toast, error } = useToast();

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (err) {
        if ((err as DOMException)?.name === 'AbortError') return;
      }
    }
    try {
      // Repli : message prêt à coller dans WhatsApp
      await copyToClipboard(`${text}\n${url}`);
      toast({ title: 'Lien copié', description: 'Collez-le dans WhatsApp pour le partager.', variant: 'success' });
    } catch {
      error('Impossible de copier le lien');
    }
  };

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={share}
        className={cn(
          'flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-navy shadow-soft backdrop-blur transition hover:bg-white',
          className,
        )}
        aria-label="Partager l'événement"
      >
        <Share2 className="h-5 w-5" aria-hidden="true" />
      </button>
    );
  }

  return (
    <button type="button" onClick={share} className={cn('btn-secondary', className)}>
      <Share2 className="h-5 w-5" aria-hidden="true" />
      Partager l&apos;événement
    </button>
  );
}
