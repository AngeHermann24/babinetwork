'use client';

import { useId, useState } from 'react';
import { subscribeNewsletter } from '@/app/(public)/(home)/actions';
import { useToast } from '@/components/Toast';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { newsletterSchema, type NewsletterValues } from '@/lib/validation';

const inputClass = (invalid?: boolean) =>
  cn(
    'h-12 w-full rounded-xl border bg-white px-4 text-[14px] text-ink placeholder:text-gray-400 transition focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25',
    invalid ? 'border-red-400' : 'border-transparent',
  );

/** Formulaire « Rejoignez notre liste de diffusion » : nom, entreprise, e-mail. */
export function NewsletterForm() {
  const { success, error: toastError } = useToast();
  const baseId = useId();
  const [values, setValues] = useState<NewsletterValues>({ full_name: '', company: '', email: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const set = (key: keyof NewsletterValues) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setValues((current) => ({ ...current, [key]: event.target.value }));

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = newsletterSchema.safeParse(values);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join('.');
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setLoading(true);
    const result = await subscribeNewsletter(parsed.data);
    setLoading(false);

    if (!result.ok) {
      if (result.fieldErrors) setErrors(result.fieldErrors);
      else toastError('Inscription impossible', result.error);
      return;
    }
    setValues({ full_name: '', company: '', email: '' });
    success('Inscription confirmée', 'Vous recevrez les prochains événements networking par e-mail.');
  };

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto mt-5 grid w-full max-w-lg gap-3 sm:grid-cols-2">
      <div>
        <label htmlFor={`${baseId}-name`} className="sr-only">
          Nom complet
        </label>
        <input
          id={`${baseId}-name`}
          type="text"
          autoComplete="name"
          placeholder="Votre nom"
          value={values.full_name}
          onChange={set('full_name')}
          aria-invalid={errors.full_name ? true : undefined}
          aria-describedby={errors.full_name ? `${baseId}-name-error` : undefined}
          className={inputClass(Boolean(errors.full_name))}
        />
        {errors.full_name && (
          <p id={`${baseId}-name-error`} role="alert" className="mt-1.5 pl-2 text-left text-[12px] font-medium text-red-200">
            {errors.full_name}
          </p>
        )}
      </div>
      <div>
        <label htmlFor={`${baseId}-company`} className="sr-only">
          Entreprise (facultatif)
        </label>
        <input
          id={`${baseId}-company`}
          type="text"
          autoComplete="organization"
          placeholder="Votre entreprise (facultatif)"
          value={values.company}
          onChange={set('company')}
          className={inputClass()}
        />
      </div>
      <div className="sm:col-span-2 sm:flex sm:gap-3">
        <div className="flex-1 max-sm:mb-3">
          <label htmlFor={`${baseId}-email`} className="sr-only">
            Adresse e-mail
          </label>
          <input
            id={`${baseId}-email`}
            type="email"
            autoComplete="email"
            placeholder="Votre adresse e-mail"
            value={values.email}
            onChange={set('email')}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? `${baseId}-email-error` : undefined}
            className={inputClass(Boolean(errors.email))}
          />
          {errors.email && (
            <p
              id={`${baseId}-email-error`}
              role="alert"
              className="mt-1.5 pl-2 text-left text-[12px] font-medium text-red-200"
            >
              {errors.email}
            </p>
          )}
        </div>
        <Button type="submit" loading={loading} className="h-12 px-7 max-sm:w-full">
          S’inscrire
        </Button>
      </div>
    </form>
  );
}
