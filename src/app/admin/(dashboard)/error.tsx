'use client';

import { RotateCcw } from 'lucide-react';
import { useEffect } from 'react';
import { Button } from '@/components/ui/Button';

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="rounded-3xl bg-white p-8 text-center shadow-card">
      <h1 className="text-[20px] font-bold text-navy">Une erreur est survenue</h1>
      <p className="mx-auto mt-2 max-w-md text-[14px] text-ink-muted">
        Impossible de charger cette page. Vérifiez votre connexion ou la configuration Supabase, puis réessayez.
      </p>
      <Button className="mt-6" onClick={reset}>
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        Réessayer
      </Button>
    </div>
  );
}
