'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import type { EmailOtpType } from '@supabase/supabase-js';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';
import { useToast } from '@/components/Toast';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Field';
import { createClient } from '@/lib/supabase/client';
import { passwordSchema } from '@/lib/validation';

type PasswordValues = z.infer<typeof passwordSchema>;
type Status = 'checking' | 'ready' | 'invalid';

export function SetPasswordForm() {
  const router = useRouter();
  const toast = useToast();
  const [status, setStatus] = useState<Status>('checking');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PasswordValues>({ resolver: zodResolver(passwordSchema), defaultValues: { password: '', confirm: '' } });

  useEffect(() => {
    const supabase = createClient();
    (async () => {
      // 1. Lien d'invitation par défaut : jetons dans le hash, traités automatiquement par supabase-js.
      const { data } = await supabase.auth.getSession();
      if (data.session) return setStatus('ready');

      // 2. Modèle d'e-mail personnalisé : ?token_hash=...&type=invite
      const params = new URLSearchParams(window.location.search);
      const tokenHash = params.get('token_hash');
      const type = params.get('type') as EmailOtpType | null;
      if (tokenHash && type) {
        const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
        return setStatus(error ? 'invalid' : 'ready');
      }

      // 3. Flux PKCE : ?code=...
      const code = params.get('code');
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        return setStatus(error ? 'invalid' : 'ready');
      }
      setStatus('invalid');
    })();
  }, []);

  const onSubmit = async ({ password }: PasswordValues) => {
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      toast.error('Impossible de définir le mot de passe', error.message);
      return;
    }
    toast.success('Mot de passe enregistré');
    router.replace('/admin');
    router.refresh();
  };

  if (status === 'checking') {
    return (
      <p className="flex items-center gap-2 text-[14px] text-ink-muted" role="status">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Vérification du lien…
      </p>
    );
  }

  if (status === 'invalid') {
    return (
      <div className="space-y-4">
        <p className="rounded-xl bg-red-50 p-3 text-[13px] font-medium text-red-700" role="alert">
          Ce lien est invalide ou a expiré. Demandez une nouvelle invitation à un administrateur.
        </p>
        <Link href="/admin/login" className="text-[14px] font-semibold text-gold-700 underline underline-offset-4">
          Retour à la connexion
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Field label="Nouveau mot de passe" error={errors.password?.message} hint="8 caractères minimum" required>
        {(props) => <Input {...props} type="password" autoComplete="new-password" {...register('password')} />}
      </Field>
      <Field label="Confirmer le mot de passe" error={errors.confirm?.message} required>
        {(props) => <Input {...props} type="password" autoComplete="new-password" {...register('confirm')} />}
      </Field>
      <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
        Enregistrer et continuer
      </Button>
    </form>
  );
}
