import type { Metadata } from 'next';
import { PageHeader } from '@/components/admin/PageHeader';
import { requireSection } from '@/lib/auth';
import { CONTENT_DEFAULTS, CONTENT_KEYS } from '@/lib/content';
import { getSiteContent } from '@/lib/content-server';
import { ContentManager } from './ContentManager';

export const metadata: Metadata = { title: 'Contenu' };

export default async function ContentPage() {
  await requireSection('contenu');
  const stored = await getSiteContent(CONTENT_KEYS);
  const initialValues = { ...CONTENT_DEFAULTS };
  for (const key of CONTENT_KEYS) {
    if (stored[key]?.trim()) initialValues[key] = stored[key];
  }

  return (
    <>
      <PageHeader
        title="Contenu"
        description="Modifiez les textes affichés sur les pages publiques : accueil, « À propos » et pied de page."
      />
      <ContentManager initialValues={initialValues} />
    </>
  );
}
