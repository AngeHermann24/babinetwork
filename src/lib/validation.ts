import { z } from 'zod';
import { fromDateTimeLocalValue } from '@/lib/dates';
import { isHttpUrl } from '@/lib/utils';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATETIME_LOCAL_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

const optionalText = (max: number, label: string) =>
  z.string().trim().max(max, `${label} : ${max} caractères maximum`);

const optionalUrl = (message: string) =>
  z
    .string()
    .trim()
    .max(2048, 'Lien trop long')
    .refine((value) => value === '' || isHttpUrl(value), message);

/* -------------------------------- Événements -------------------------------- */

export const eventFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, 'Le titre doit contenir au moins 3 caractères')
      .max(160, 'Le titre ne doit pas dépasser 160 caractères'),
    slug: z
      .string()
      .trim()
      .min(3, 'Le slug doit contenir au moins 3 caractères')
      .max(100, 'Le slug ne doit pas dépasser 100 caractères')
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Uniquement des lettres minuscules sans accent, des chiffres et des tirets'),
    description: optionalText(5000, 'Description'),
    start_at: z.string().regex(DATETIME_LOCAL_RE, 'La date et l’heure de début sont requises'),
    end_at: z.string().regex(DATETIME_LOCAL_RE, 'La date et l’heure de fin sont requises'),
    location_name: z
      .string()
      .trim()
      .min(2, 'Le lieu est requis')
      .max(160, 'Le lieu ne doit pas dépasser 160 caractères'),
    location_address: optionalText(200, 'Adresse'),
    city: z.string().trim().min(2, 'La ville est requise').max(80, 'Ville : 80 caractères maximum'),
    organizer_id: z.string().refine((value) => value === '' || UUID_RE.test(value), 'Organisateur invalide'),
    category: optionalText(60, 'Catégorie'),
    registration_url: optionalUrl('Lien invalide : il doit commencer par https://'),
    cover_image_url: optionalUrl('Image invalide'),
    is_published: z.boolean(),
    is_featured: z.boolean(),
  })
  .refine((values) => values.end_at > values.start_at, {
    path: ['end_at'],
    message: 'La fin doit être postérieure au début',
  });

export type EventFormValues = z.infer<typeof eventFormSchema>;

const nullIfEmpty = (value: string) => (value.trim() === '' ? null : value.trim());

/** Valeurs du formulaire -> ligne de la table events */
export function toEventPayload(values: EventFormValues) {
  return {
    title: values.title,
    slug: values.slug,
    description: nullIfEmpty(values.description),
    start_at: fromDateTimeLocalValue(values.start_at),
    end_at: fromDateTimeLocalValue(values.end_at),
    location_name: values.location_name,
    location_address: nullIfEmpty(values.location_address),
    city: values.city || 'Abidjan',
    organizer_id: nullIfEmpty(values.organizer_id),
    category: nullIfEmpty(values.category),
    registration_url: nullIfEmpty(values.registration_url),
    cover_image_url: nullIfEmpty(values.cover_image_url),
    is_published: values.is_published,
    is_featured: values.is_featured,
  };
}

/* ------------------------------ Organisateurs ------------------------------- */

export const organizerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Le nom doit contenir au moins 2 caractères')
    .max(120, 'Le nom ne doit pas dépasser 120 caractères'),
  logo_url: optionalUrl('Logo invalide'),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Couleur invalide (format #RRGGBB)')
    .default('#1E3A6E'),
});

export type OrganizerFormValues = z.infer<typeof organizerSchema>;

/* ------------------------------ Authentification ---------------------------- */

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'L’adresse e-mail est requise').email('Adresse e-mail invalide'),
  password: z.string().min(1, 'Le mot de passe est requis'),
});

export const passwordSchema = z
  .object({
    password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
    confirm: z.string(),
  })
  .refine((values) => values.password === values.confirm, {
    path: ['confirm'],
    message: 'Les mots de passe ne correspondent pas',
  });

export const roleSchema = z.enum(['admin', 'editor', 'events', 'organizers'], { message: 'Rôle invalide' });

export const inviteSchema = z.object({
  email: z.string().trim().toLowerCase().min(1, 'L’adresse e-mail est requise').email('Adresse e-mail invalide'),
  role: roleSchema,
});

/* --------------------------------- Contenu ---------------------------------- */

const contentField = (label: string, max: number) =>
  z
    .string()
    .trim()
    .min(10, `${label} doit contenir au moins 10 caractères`)
    .max(max, `${label} ne doit pas dépasser ${max} caractères`);

export const contentSchema = z.object({
  home_eyebrow: contentField('Le sur-titre', 160),
  home_title: contentField('Le titre', 200),
  home_title_accent: z.string().trim().max(80, 'L’accent ne doit pas dépasser 80 caractères'),
  home_description: contentField('La description', 600),
  apropos_intro: contentField('L’introduction', 1200),
  apropos_points: contentField('La liste', 3000),
  apropos_outro: contentField('La conclusion', 1200),
  footer_description: contentField('Le texte du pied de page', 400),
});

export type ContentFormValues = z.infer<typeof contentSchema>;

export const uuidSchema = z.string().regex(UUID_RE, 'Identifiant invalide');

/* ---------------------------------- Membres --------------------------------- */

const linkedinUrl = optionalUrl('Lien invalide : il doit commencer par https://').refine(
  (value) => {
    if (!value) return true;
    try {
      return new URL(value).hostname.replace(/^www\./, '').endsWith('linkedin.com');
    } catch {
      return false;
    }
  },
  'Collez l’adresse de votre profil LinkedIn (linkedin.com/…)',
);

export const memberProfileSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, 'Le nom doit contenir au moins 2 caractères')
    .max(120, 'Le nom ne doit pas dépasser 120 caractères'),
  role_title: optionalText(120, 'Métier / poste'),
  company: optionalText(120, 'Entreprise'),
  bio: optionalText(600, 'Présentation'),
  photo_url: optionalUrl('Photo invalide'),
  linkedin_url: linkedinUrl,
  is_visible: z.boolean(),
});

export type MemberProfileValues = z.infer<typeof memberProfileSchema>;

/** Valeurs du formulaire -> ligne de la table members */
export function toMemberPayload(values: MemberProfileValues) {
  return {
    full_name: values.full_name,
    role_title: nullIfEmpty(values.role_title),
    company: nullIfEmpty(values.company),
    bio: nullIfEmpty(values.bio),
    photo_url: nullIfEmpty(values.photo_url),
    linkedin_url: nullIfEmpty(values.linkedin_url),
    is_visible: values.is_visible,
  };
}

export const signupSchema = z
  .object({
    full_name: z
      .string()
      .trim()
      .min(2, 'Le nom doit contenir au moins 2 caractères')
      .max(120, 'Le nom ne doit pas dépasser 120 caractères'),
    email: z.string().trim().min(1, 'L’adresse e-mail est requise').email('Adresse e-mail invalide'),
    password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
    confirm: z.string(),
  })
  .refine((values) => values.password === values.confirm, {
    path: ['confirm'],
    message: 'Les mots de passe ne correspondent pas',
  });

export type SignupValues = z.infer<typeof signupSchema>;

/* --------------------------------- Newsletter --------------------------------- */

export const newsletterSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, 'Le nom doit contenir au moins 2 caractères')
    .max(120, 'Le nom ne doit pas dépasser 120 caractères'),
  company: optionalText(120, 'Entreprise'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'L’adresse e-mail est requise')
    .email('Adresse e-mail invalide'),
});

export type NewsletterValues = z.infer<typeof newsletterSchema>;

/** Convertit les erreurs zod en { champ: message } (premier message par champ). */
export function fieldErrorsFrom(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || 'form';
    result[key] ??= issue.message;
  }
  return result;
}
