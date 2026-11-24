import type { Metadata } from 'next';
import { AuthCard } from '@/components/admin/AuthCard';
import { hasSupabaseEnv } from '@/lib/env';
import { LoginForm } from './LoginForm';

export const metadata: Metadata = { title: 'Connexion' };

const ERRORS: Record<string, string> = {
  forbidden: "Votre compte n'a pas accès au back-office. Contactez un administrateur.",
};

export default function LoginPage({ searchParams }: { searchParams: { next?: string; error?: string } }) {
  const next = searchParams.next?.startsWith('/admin') && !searchParams.next.startsWith('//') ? searchParams.next : '/admin';

  return (
    <AuthCard title="Connexion" description="Accédez au back-office de l’agenda networking.">
      {!hasSupabaseEnv() && (
        <p className="mb-4 rounded-xl bg-amber-50 p-3 text-[13px] text-amber-800" role="alert">
          Supabase n’est pas configuré : renseignez NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_ANON_KEY (voir README).
        </p>
      )}
      <LoginForm next={next} initialError={searchParams.error ? ERRORS[searchParams.error] : undefined} />
    </AuthCard>
  );
}
