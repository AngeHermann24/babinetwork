import { STORAGE_BUCKET } from '@/lib/env';

/** Chemin interne au bucket à partir d'une URL publique Supabase, sinon null. */
export function storagePathFromUrl(url: string | null | undefined, bucket: string = STORAGE_BUCKET): string | null {
  if (!url) return null;
  const marker = `/storage/v1/object/public/${bucket}/`;
  const index = url.indexOf(marker);
  return index === -1 ? null : decodeURIComponent(url.slice(index + marker.length));
}

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function formatLocation(event: { location_name: string; location_address?: string | null; city?: string | null }) {
  return [event.location_name, event.location_address, event.city].filter(Boolean).join(', ');
}
