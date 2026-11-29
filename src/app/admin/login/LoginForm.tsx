'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, LogIn, Mail } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';
import { OAuthButtons } from '@/components/OAuthButtons';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Field';
import { createClient } from '@/lib/supabase/client';
import { loginSchema } from '@/lib/validation';

type LoginValues = z.infer<typeof loginSchema>;

const translateAuthError = (message: string) => {
  if (/invalid login credentials/i.test(message)) return 'E-mail ou mot de passe incorrect.';
  if (/email not confirmed/i.test(message)) return 'Adresse e-mail non confirmée. Vérifiez votre boîte de réception.';
  if (/rate limit|too many/i.test(message)) return 'Trop de tentatives. Patientez quelques minutes.';
  return 'Connexion impossible pour le moment. Réessayez.';
};

export function LoginForm({ next, initialError, social = false }: { next: string; initialError?: string; social?: boolean }) {
  const router = useRouter();
  const [formError, setFormError] = useState(initialError);
  const [showPassword, setShowPassword] = useState(false);
  const [magicSending, setMagicSending] = useState(false);
  const [magicSent, setMagicSent] = useState(false);
  const {
    register,
    handleSubmit,
    getValues,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });

  const onSubmit = async (values: LoginValues) => {
    setFormError(undefined);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword(values);
    if (error) {
      setFormError(translateAuthError(error.message));
      return;
    }
    router.replace(next);
    router.refresh();
  };

  /** Connexion sans mot de passe : envoie un lien magique à l'adresse saisie. */
  const sendMagicLink = async () => {
    setFormError(undefined);
    setMagicSent(false);
    if (!(await trigger('email'))) return;
    setMagicSending(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email: getValues('email'),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        shouldCreateUser: true,
      },
    });
    setMagicSending(false);
    if (error) {
      setFormError(translateAuthError(error.message));
      return;
    }
    setMagicSent(true);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {formError && (
        <p className="rounded-xl bg-red-50 p-3 text-[13px] font-medium text-red-700" role="alert">
          {formError}
        </p>
      )}
      <Field label="Adresse e-mail" error={errors.email?.message} required>
        {(props) => <Input {...props} type="email" autoComplete="email" placeholder="vous@exemple.com" {...register('email')} />}
      </Field>
      <Field label="Mot de passe" error={errors.password?.message} required>
        {(props) => (
          <div className="relative">
            <Input
              {...props}
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              className="pr-12"
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100"
              aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
        )}
      </Field>
      <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
        {!isSubmitting && <LogIn className="h-5 w-5" aria-hidden="true" />}
        Se connecter
      </Button>
      {social && (
        <>
          <Button
            type="button"
            variant="secondary"
            size="lg"
            className="w-full"
            loading={magicSending}
            onClick={sendMagicLink}
          >
            {!magicSending && <Mail className="h-5 w-5" aria-hidden="true" />}
            Recevoir un lien de connexion par e-mail
          </Button>
          {magicSent && (
            <p className="rounded-xl bg-green-50 p-3 text-[13px] font-medium text-green-800" role="status">
              Lien envoyé à {getValues('email')} : cliquez dessus pour vous connecter. Pensez à vérifier les spams.
            </p>
          )}
          <OAuthButtons next={next} onError={setFormError} />
        </>
      )}
    </form>
  );
}
