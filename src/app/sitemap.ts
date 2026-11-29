import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/env';
import { getPublishedSlugs } from '@/lib/events';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const events = await getPublishedSlugs();
  return [
    { url: `${SITE_URL}/`, changeFrequency: 'daily', priority: 1, lastModified: new Date() },
    { url: `${SITE_URL}/membres`, changeFrequency: 'daily', priority: 0.7, lastModified: new Date() },
    { url: `${SITE_URL}/a-propos`, changeFrequency: 'monthly', priority: 0.5, lastModified: new Date() },
    { url: `${SITE_URL}/faq`, changeFrequency: 'monthly', priority: 0.4, lastModified: new Date() },
    { url: `${SITE_URL}/confidentialite`, changeFrequency: 'yearly', priority: 0.3, lastModified: new Date() },
    ...events.map(({ slug, updated_at }) => ({
      url: `${SITE_URL}/evenements/${slug}`,
      lastModified: new Date(updated_at),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
  ];
}
