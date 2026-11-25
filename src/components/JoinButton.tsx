import { MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const WHATSAPP_URL = 'https://chat.whatsapp.com/GbsKQ5Ky0MmK0pWT713CKt';

/** Bouton d'appel à rejoindre la communauté WhatsApp (lien externe). */
export function JoinButton({ className }: { className?: string }) {
  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full bg-gold-gradient font-semibold text-white shadow-gold transition hover:brightness-105 active:scale-[0.98]',
        className,
      )}
      aria-label="Nous rejoindre sur WhatsApp (ouvre un nouvel onglet)"
    >
      <MessageCircle className="h-5 w-5" strokeWidth={2.1} aria-hidden="true" />
      Nous rejoindre
    </a>
  );
}
