import type { Metadata } from 'next';
import { PageHeader } from '@/components/admin/PageHeader';
import { requireSection } from '@/lib/auth';
import { APROPOS_DEFAULTS, APROPOS_KEYS, getSiteContent } from '@/lib/content';
import { ContentManager } from './ContentManager';

export const metadata: Metadata = { title: 'Contenu' };

export default async function ContentPage() {
  await requireSection('contenu');
  const stored = await getSiteContent(APROPOS_KEYS);
  const initialValues = { ...APROPOS_DEFAULTS };
  for (const key of APROPOS_KEYS) {
    if (stored[key]?.trim()) initialValues[key] = stored[key];
  }

  return (
    <>
      <PageHeader title="Contenu" description="Modifiez les textes affichés sur la page « À propos » du site public." />
      <ContentManager initialValues={initialValues} />
    </>
  );
}
