'use client';

import { Facebook } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { createClient } from '@/lib/supabase/client';

type Provider = 'google' | 'facebook';

function GoogleIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l-.02.15 3.5 2.7.24.03c2.2-2 3.5-5 3.5-8.8z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.8-2.9c-1 .7-2.4 1.2-4.1 1.2-3.2 0-5.8-2.1-6.8-5.1l-.14.01-3.4 2.6-.04.12C3.6 21.4 7.4 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.2 14.3c-.25-.75-.4-1.55-.4-2.3s.15-1.6.4-2.3l-.01-.16-3.44-2.7-.11.05C.6 8.7 0 10.3 0 12s.6 3.3 1.65 4.6l3.55-2.3z"
      />
      <path
        fill="#EA4335"
        d="M12 4.6c2.3 0 3.8 1 4.7 1.8l3.4-3.3C18.1 1.1 15.2 0 12 0 7.4 0 3.6 2.6 1.65 6.9l3.55 2.7c1-3 3.6-5 6.8-5z"
      />
    </svg>
  );
}

/** Boutons « Continuer avec Google / Facebook » — connexion et inscription membres.
 *  Chaque bouton n'apparaît que si son provider est configuré côté Supabase
 *  (flags NEXT_PUBLIC_OAUTH_GOOGLE / NEXT_PUBLIC_OAUTH_FACEBOOK = "1"). */
export function OAuthButtons({ next, onError }: { next: string; onError: (message: string) => void }) {
  const [loading, setLoading] = useState<Provider | null>(null);
  const enabled: Provider[] = [
    process.env.NEXT_PUBLIC_OAUTH_GOOGLE === '1' ? 'google' : null,
    process.env.NEXT_PUBLIC_OAUTH_FACEBOOK === '1' ? 'facebook' : null,
  ].filter(Boolean) as Provider[];
  if (enabled.length === 0) return null;

  const signInWith = async (provider: Provider) => {
    setLoading(provider);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    if (error) {
      onError('Connexion impossible pour le moment. Réessayez.');
      setLoading(null);
    }
    // Sans erreur : le navigateur est redirigé vers le fournisseur.
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-gray-200" />
        <span className="text-[12px] font-medium uppercase tracking-wide text-ink-muted">ou</span>
        <span className="h-px flex-1 bg-gray-200" />
      </div>
      <div className="grid gap-2.5">
        {enabled.includes('google') && (
          <Button
            type="button"
            variant="secondary"
            size="lg"
            className="w-full"
            loading={loading === 'google'}
            disabled={loading !== null}
            onClick={() => signInWith('google')}
          >
            {loading !== 'google' && <GoogleIcon />}
            Continuer avec Google
          </Button>
        )}
        {enabled.includes('facebook') && (
          <Button
            type="button"
            variant="secondary"
            size="lg"
            className="w-full"
            loading={loading === 'facebook'}
            disabled={loading !== null}
            onClick={() => signInWith('facebook')}
          >
            {loading !== 'facebook' && <Facebook className="h-5 w-5 text-[#1877F2]" aria-hidden="true" />}
            Continuer avec Facebook
          </Button>
        )}
      </div>
    </div>
  );
}
