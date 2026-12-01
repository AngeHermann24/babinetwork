'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ExternalLink, Plus, Save, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState, useTransition } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { saveEvent } from '@/app/admin/(dashboard)/evenements/actions';
import { saveOrganizer } from '@/app/admin/(dashboard)/organisateurs/actions';
import { AddressAutocomplete } from '@/components/admin/AddressAutocomplete';
import { EventCard } from '@/components/EventCard';
import { useToast } from '@/components/Toast';
import { Button, buttonClasses } from '@/components/ui/Button';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import { ImageUpload } from '@/components/ui/ImageUpload';
import { Switch } from '@/components/ui/Switch';
import { fromDateTimeLocalValue, toDateTimeLocalValue } from '@/lib/dates';
import { slugify } from '@/lib/slug';
import { eventFormSchema, type EventFormValues } from '@/lib/validation';
import type { EventRow, Organizer, PublicEvent } from '@/types';

const CATEGORIES = ['Conférence', 'Afterwork', 'Forum', 'Atelier', 'Petit-déjeuner', 'Salon', 'Gala', 'Masterclass'];
const DATETIME_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

interface EventFormProps {
  event?: EventRow;
  organizers: Organizer[];
  /** Valeurs par défaut des dates pour un nouvel événement (format datetime-local). */
  defaultStart: string;
  defaultEnd: string;
}

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl bg-white p-5 shadow-card sm:p-6">
      <h2 className="text-[16px] font-bold text-navy">{title}</h2>
      {description && <p className="mt-0.5 text-[13px] text-ink-muted">{description}</p>}
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

function addHours(value: string, hours: number) {
  const date = new Date(`${value}:00Z`);
  date.setUTCHours(date.getUTCHours() + hours);
  return date.toISOString().slice(0, 16);
}

export function EventForm({ event, organizers: initialOrganizers, defaultStart, defaultEnd }: EventFormProps) {
  const router = useRouter();
  const toast = useToast();
  const [organizers, setOrganizers] = useState(initialOrganizers);
  const [slugEdited, setSlugEdited] = useState(Boolean(event));
  const [quickOrganizer, setQuickOrganizer] = useState<string | null>(null);
  const [creatingOrganizer, startOrganizerTransition] = useTransition();

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    getValues,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    mode: 'onTouched',
    defaultValues: {
      title: event?.title ?? '',
      slug: event?.slug ?? '',
      description: event?.description ?? '',
      start_at: event ? toDateTimeLocalValue(event.start_at) : defaultStart,
      end_at: event ? toDateTimeLocalValue(event.end_at) : defaultEnd,
      location_name: event?.location_name ?? '',
      location_address: event?.location_address ?? '',
      city: event?.city ?? 'Abidjan',
      organizer_id: event?.organizer_id ?? '',
      category: event?.category ?? '',
      registration_url: event?.registration_url ?? '',
      cover_image_url: event?.cover_image_url ?? '',
      is_published: event?.is_published ?? false,
      is_featured: event?.is_featured ?? false,
    },
  });

  const values = useWatch({ control });

  // Slug généré automatiquement depuis le titre tant qu'il n'a pas été modifié à la main.
  useEffect(() => {
    if (!slugEdited) setValue('slug', slugify(values.title ?? ''), { shouldValidate: Boolean(values.title) });
  }, [values.title, slugEdited, setValue]);

  const preview = useMemo<PublicEvent>(() => {
    const start = DATETIME_RE.test(values.start_at ?? '') ? fromDateTimeLocalValue(values.start_at!) : new Date().toISOString();
    const end = DATETIME_RE.test(values.end_at ?? '') ? fromDateTimeLocalValue(values.end_at!) : start;
    const organizer = organizers.find((o) => o.id === values.organizer_id) ?? null;
    return {
      id: event?.id ?? 'apercu',
      title: values.title || 'Titre de l’événement',
      slug: values.slug || 'apercu',
      description: values.description || null,
      start_at: start,
      end_at: end,
      location_name: values.location_name || 'Lieu de l’événement',
      location_address: values.location_address || null,
      city: values.city || 'Abidjan',
      registration_url: values.registration_url || null,
      cover_image_url: values.cover_image_url || null,
      category: values.category || null,
      organizer: organizer ? { id: organizer.id, name: organizer.name, logo_url: organizer.logo_url, color: organizer.color } : null,
    };
  }, [values, organizers, event?.id]);

  const createOrganizer = () => {
    const name = quickOrganizer?.trim() ?? '';
    if (name.length < 2) {
      toast.error('Nom trop court', 'Le nom doit contenir au moins 2 caractères.');
      return;
    }
    startOrganizerTransition(async () => {
      const result = await saveOrganizer(null, { name, logo_url: '', color: '#1E3A6E' });
      if (!result.ok) return toast.error('Création impossible', result.error);
      setOrganizers((current) => [...current, result.data].sort((a, b) => a.name.localeCompare(b.name, 'fr')));
      setValue('organizer_id', result.data.id, { shouldDirty: true });
      setQuickOrganizer(null);
      toast.success('Organisateur créé');
    });
  };

  const onSubmit = async (formValues: EventFormValues) => {
    const result = await saveEvent(event?.id ?? null, formValues);
    if (!result.ok) {
      for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
        setError(field as keyof EventFormValues, { message });
      }
      toast.error('Enregistrement impossible', result.error);
      return;
    }
    toast.success(event ? 'Événement mis à jour' : 'Événement créé', formValues.is_published ? 'Il est visible sur le site.' : 'Enregistré en brouillon.');
    router.push('/admin/evenements');
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_400px]">
      <div className="space-y-6">
        <Section title="Informations" description="Titre, adresse de la page et description.">
          <Field label="Titre" error={errors.title?.message} required>
            {(props) => <Input {...props} placeholder="Conférence Business & Innovation" {...register('title')} />}
          </Field>
          <Field
            label="Slug (adresse de la page)"
            error={errors.slug?.message}
            hint={`/evenements/${values.slug || '…'} — généré automatiquement, modifiable.`}
            required
          >
            {(props) => (
              <div className="flex gap-2">
                <Input
                  {...props}
                  {...register('slug', { onChange: () => setSlugEdited(true) })}
                  spellCheck={false}
                  autoCapitalize="none"
                />
                {slugEdited && (
                  <Button
                    variant="secondary"
                    className="h-11"
                    onClick={() => {
                      setSlugEdited(false);
                      setValue('slug', slugify(getValues('title')), { shouldValidate: true, shouldDirty: true });
                    }}
                  >
                    Régénérer
                  </Button>
                )}
              </div>
            )}
          </Field>
          <Field label="Catégorie" error={errors.category?.message}>
            {(props) => <Input {...props} list="event-categories" placeholder="Conférence" {...register('category')} />}
          </Field>
          <datalist id="event-categories">
            {CATEGORIES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          <Field label="Description" error={errors.description?.message} hint={`${values.description?.length ?? 0} / 5000 caractères`}>
            {(props) => (
              <Textarea {...props} rows={5} placeholder="Regards d’experts, retours d’expérience et networking." {...register('description')} />
            )}
          </Field>
        </Section>

        <Section title="Date et horaires" description="Heure d’Abidjan (GMT, sans heure d’été).">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Début" error={errors.start_at?.message} required>
              {(props) => (
                <Input
                  {...props}
                  type="datetime-local"
                  {...register('start_at', {
                    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                      const start = e.target.value;
                      const end = getValues('end_at');
                      if (DATETIME_RE.test(start) && (!DATETIME_RE.test(end) || end <= start)) {
                        setValue('end_at', addHours(start, 3), { shouldValidate: true });
                      }
                    },
                  })}
                />
              )}
            </Field>
            <Field label="Fin" error={errors.end_at?.message} required>
              {(props) => <Input {...props} type="datetime-local" {...register('end_at')} />}
            </Field>
          </div>
        </Section>

        <Section title="Lieu">
          <Field label="Nom du lieu" error={errors.location_name?.message} required>
            {(props) => <Input {...props} placeholder="Hôtel Sofitel Abidjan Cocody" {...register('location_name')} />}
          </Field>
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_200px]">
            <Field
              label="Adresse"
              error={errors.location_address?.message}
              hint="Tapez une adresse ou un lieu puis choisissez une suggestion : le nom du lieu et la ville se remplissent automatiquement."
            >
              {(props) => (
                <Controller
                  control={control}
                  name="location_address"
                  render={({ field }) => (
                    <AddressAutocomplete
                      {...props}
                      placeholder="Boulevard Hassan II, Cocody"
                      value={field.value}
                      onChange={field.onChange}
                      onSelect={(suggestion) => {
                        setValue('location_address', suggestion.address || suggestion.label, { shouldDirty: true });
                        if (!getValues('location_name')) {
                          setValue('location_name', suggestion.name, { shouldDirty: true, shouldValidate: true });
                        }
                        if (suggestion.city) {
                          setValue('city', suggestion.city, { shouldDirty: true, shouldValidate: true });
                        }
                      }}
                    />
                  )}
                />
              )}
            </Field>
            <Field label="Ville" error={errors.city?.message} required>
              {(props) => <Input {...props} {...register('city')} />}
            </Field>
          </div>
        </Section>

        <Section title="Organisation et inscription">
          <Field
            label="Organisateur"
            error={errors.organizer_id?.message}
            hint="Affiché sous la forme « Organisé par … »."
          >
            {(props) => (
              <div className="flex flex-col gap-2 sm:flex-row">
                <Select {...props} {...register('organizer_id')}>
                  <option value="">— Aucun organisateur —</option>
                  {organizers.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
                </Select>
                {quickOrganizer === null && (
                  <Button variant="secondary" className="h-11" onClick={() => setQuickOrganizer('')}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Nouveau
                  </Button>
                )}
              </div>
            )}
          </Field>
          {quickOrganizer !== null && (
            <div className="rounded-2xl bg-cream p-4">
              <label htmlFor="quick-organizer" className="mb-1.5 block text-[13px] font-medium text-ink">
                Nom du nouvel organisateur
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  id="quick-organizer"
                  value={quickOrganizer}
                  onChange={(e) => setQuickOrganizer(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      createOrganizer();
                    }
                  }}
                  placeholder="ex. : la CGECI"
                  autoFocus
                />
                <div className="flex gap-2">
                  <Button onClick={createOrganizer} loading={creatingOrganizer} className="h-11">
                    Créer
                  </Button>
                  <Button variant="ghost" size="icon" className="h-11 w-11" onClick={() => setQuickOrganizer(null)} aria-label="Annuler la création">
                    <X className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
              <p className="mt-1.5 text-[12px] text-ink-muted">Le logo pourra être ajouté depuis la page Organisateurs.</p>
            </div>
          )}
          <Field label="Lien d’inscription" error={errors.registration_url?.message} hint="Ouvert dans un nouvel onglet par le bouton « S’inscrire à l’événement ».">
            {(props) => <Input {...props} type="url" inputMode="url" placeholder="https://…" {...register('registration_url')} />}
          </Field>
        </Section>

        <Section title="Visuel">
          <Controller
            control={control}
            name="cover_image_url"
            render={({ field, fieldState }) => (
              <ImageUpload
                label="Image de couverture"
                folder="events"
                value={field.value}
                onChange={(url) => field.onChange(url)}
                error={fieldState.error?.message}
                hint="Format paysage conseillé (1600 × 900). JPG, PNG, WebP ou AVIF — 5 Mo max."
              />
            )}
          />
        </Section>

        <Section title="Publication">
          <Controller
            control={control}
            name="is_published"
            render={({ field }) => (
              <Switch checked={field.value} onChange={field.onChange} label="Publié" description="Visible sur le site public." />
            )}
          />
          <Controller
            control={control}
            name="is_featured"
            render={({ field }) => (
              <Switch checked={field.value} onChange={field.onChange} label="À la une" description="Mis en avant parmi les événements." />
            )}
          />
        </Section>

        <div className="sticky bottom-0 z-10 -mx-4 flex gap-3 border-t border-gray-200/70 bg-[#F7F5F0]/95 px-4 py-3 backdrop-blur sm:bottom-4 sm:mx-0 sm:justify-end sm:rounded-full sm:border sm:bg-white/95 sm:px-3 sm:shadow-card">
          <Link href="/admin/evenements" className={buttonClasses('secondary')}>
            Annuler
          </Link>
          {event?.is_published && (
            <a
              href={`/evenements/${event.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses('secondary', 'md', 'hidden sm:inline-flex')}
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              Voir sur le site
            </a>
          )}
          <Button type="submit" loading={isSubmitting} disabled={Boolean(event) && !isDirty} className="flex-1 sm:flex-none">
            {!isSubmitting && <Save className="h-4 w-4" aria-hidden="true" />}
            {event ? 'Enregistrer' : 'Créer l’événement'}
          </Button>
        </div>
      </div>

      <aside className="xl:sticky xl:top-8 xl:self-start" aria-label="Aperçu en direct de la carte publique">
        <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.12em] text-ink-muted">Aperçu en direct</p>
        <div className="mx-auto max-w-[390px] rounded-[2rem] bg-page p-4 ring-1 ring-gray-200/70">
          <EventCard event={preview} preview />
          {!values.is_published && (
            <p className="mt-3 text-center text-[12px] text-ink-muted">Brouillon : non visible sur le site.</p>
          )}
        </div>
      </aside>
    </form>
  );
}
