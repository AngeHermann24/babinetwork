'use client';

import { useId, useState } from 'react';
import { Send } from 'lucide-react';
import { subscribeNewsletter } from '@/app/(public)/(home)/actions';
import { useToast } from '@/components/Toast';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { newsletterSchema, type NewsletterValues } from '@/lib/validation';

const inputClass = (invalid?: boolean) =>
  cn(
    'h-11 w-full rounded-xl border bg-white/[0.07] px-4 text-[14px] text-white placeholder:text-white/35 transition focus:border-gold-light focus:outline-none focus:ring-2 focus:ring-gold/30',
    invalid ? 'border-red-400' : 'border-white/15',
  );

const labelClass = 'mb-1.5 block text-left text-[12px] font-medium text-white/60';

/** Formulaire « Rejoignez notre liste de diffusion » : nom, entreprise, e-mail + consentement. */
export function NewsletterForm() {
  const { success, error: toastError } = useToast();
  const baseId = useId();
  const [values, setValues] = useState<NewsletterValues>({ full_name: '', company: '', email: '' });
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const set = (key: keyof NewsletterValues) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setValues((current) => ({ ...current, [key]: event.target.value }));

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = newsletterSchema.safeParse(values);
    const fieldErrors: Record<string, string> = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path.join('.');
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
    }
    if (!consent) fieldErrors.consent = 'Veuillez accepter pour continuer';
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setLoading(true);
    const result = await subscribeNewsletter(parsed.data!);
    setLoading(false);

    if (!result.ok) {
      if (result.fieldErrors) setErrors(result.fieldErrors);
      else toastError('Inscription impossible', result.error);
      return;
    }
    setValues({ full_name: '', company: '', email: '' });
    setConsent(false);
    success('Inscription confirmée', 'Vous recevrez les prochains événements networking par e-mail.');
  };

  return (
    <form onSubmit={onSubmit} noValidate className="grid w-full gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor={`${baseId}-name`} className={labelClass}>
          Nom <span className="text-gold-light">*</span>
        </label>
        <input
          id={`${baseId}-name`}
          type="text"
          autoComplete="name"
          value={values.full_name}
          onChange={set('full_name')}
          aria-invalid={errors.full_name ? true : undefined}
          aria-describedby={errors.full_name ? `${baseId}-name-error` : undefined}
          className={inputClass(Boolean(errors.full_name))}
        />
        {errors.full_name && (
          <p id={`${baseId}-name-error`} role="alert" className="mt-1.5 pl-1 text-left text-[12px] font-medium text-red-300">
            {errors.full_name}
          </p>
        )}
      </div>
      <div>
        <label htmlFor={`${baseId}-company`} className={labelClass}>
          Entreprise
        </label>
        <input
          id={`${baseId}-company`}
          type="text"
          autoComplete="organization"
          value={values.company}
          onChange={set('company')}
          className={inputClass()}
        />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={`${baseId}-email`} className={labelClass}>
          Email <span className="text-gold-light">*</span>
        </label>
        <input
          id={`${baseId}-email`}
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={set('email')}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? `${baseId}-email-error` : undefined}
          className={inputClass(Boolean(errors.email))}
        />
        {errors.email && (
          <p id={`${baseId}-email-error`} role="alert" className="mt-1.5 pl-1 text-left text-[12px] font-medium text-red-300">
            {errors.email}
          </p>
        )}
      </div>
      <div className="sm:col-span-2">
        <label className="flex cursor-pointer items-start gap-2.5 text-left text-[12.5px] leading-relaxed text-white/60">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            aria-invalid={errors.consent ? true : undefined}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-white/25 bg-white/10 accent-gold"
          />
          J’accepte de recevoir les communications de Babi network et que mes données soient utilisées à cette fin.
        </label>
        {errors.consent && (
          <p role="alert" className="mt-1.5 pl-6 text-left text-[12px] font-medium text-red-300">
            {errors.consent}
          </p>
        )}
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" loading={loading} className="h-11 gap-2 px-7">
          Je m’inscris
          <Send className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </form>
  );
}
