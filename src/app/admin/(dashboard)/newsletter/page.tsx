import type { Metadata } from 'next';
import { PageHeader } from '@/components/admin/PageHeader';
import { requireSection } from '@/lib/auth';
import { getPrisma, toIsoRow } from '@/lib/prisma';
import type { NewsletterSubscriber } from '@/types';
import { NewsletterManager } from './NewsletterManager';

export const metadata: Metadata = { title: 'Newsletter' };

export default async function NewsletterAdminPage() {
  await requireSection('newsletter');
  const prisma = getPrisma();
  if (!prisma) throw new Error('Base de données non configurée (DATABASE_URL).');
  const data = await prisma.newsletterSubscriber.findMany({ orderBy: { created_at: 'desc' } });
  const subscribers = data.map((row) => toIsoRow(row) as NewsletterSubscriber);

  return (
    <>
      <PageHeader
        title="Liste de diffusion"
        description="Inscriptions à la newsletter : exportez la liste pour vos communications ou retirez un contact."
      />
      <NewsletterManager subscribers={subscribers} />
    </>
  );
}
