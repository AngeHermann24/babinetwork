import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { EmptyState } from '@/components/EmptyState';
import { Header } from '@/components/Header';

export default function EventNotFound() {
  return (
    <main className="pb-10">
      <Header />
      <div className="mt-5 px-4">
        <EmptyState
          title="Événement introuvable"
          description="Cet événement n'existe pas, n'est plus publié ou a été déplacé."
        >
          <Link href="/" className="btn-primary">
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            Voir l&apos;agenda
          </Link>
        </EmptyState>
      </div>
    </main>
  );
}
