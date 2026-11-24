import { UsersRound } from 'lucide-react';
import { cn } from '@/lib/utils';

const JOIN_URL = 'https://bit.ly/m/babi-network';

/** Bouton d'appel à rejoindre la communauté (lien externe). */
export function JoinButton({ className }: { className?: string }) {
  return (
    <a
      href={JOIN_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full bg-gold-gradient font-semibold text-white shadow-gold transition hover:brightness-105 active:scale-[0.98]',
        className,
      )}
      aria-label="Nous rejoindre (ouvre un nouvel onglet)"
    >
      <UsersRound className="h-5 w-5" strokeWidth={2.1} aria-hidden="true" />
      Nous rejoindre
    </a>
  );
}
