import 'server-only';
import { revalidatePath } from 'next/cache';

/** Revalidation à la demande (ISR) des pages publiques après une modification. */
export function revalidatePublicPages(...slugs: Array<string | null | undefined>) {
  revalidatePath('/');
  revalidatePath('/membres');
  revalidatePath('/sitemap.xml');
  for (const slug of new Set(slugs.filter(Boolean))) revalidatePath(`/evenements/${slug}`);
  revalidatePath('/admin', 'layout');
}

export function dbErrorMessage(error: { code?: string; message: string }): string {
  switch (error.code) {
    case '23505':
      return 'Cette valeur existe déjà.';
    case '23503':
      return 'Élément lié introuvable (organisateur supprimé ?).';
    case '23514':
      return 'Données invalides : vérifiez les dates et les champs obligatoires.';
    case '42501':
      return 'Action non autorisée pour votre compte.';
    default:
      return `Erreur de la base de données : ${error.message}`;
  }
}
