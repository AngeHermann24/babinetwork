'use client';

import { RotateCcw } from 'lucide-react';
import { useEffect } from 'react';
import { EmptyState } from '@/components/EmptyState';
import { Header } from '@/components/Header';

export default function PublicError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="pb-10">
      <Header />
      <div className="mt-5 px-4">
        <EmptyState
          title="Oups, un problème est survenu"
          description="Impossible de charger les événements pour le moment. Vérifiez votre connexion et réessayez."
        >
          <button type="button" onClick={reset} className="btn-primary">
            <RotateCcw className="h-5 w-5" aria-hidden="true" />
            Réessayer
          </button>
        </EmptyState>
      </div>
    </main>
  );
}
