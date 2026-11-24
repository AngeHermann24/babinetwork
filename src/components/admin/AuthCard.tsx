import Link from 'next/link';
import { Logo } from '@/components/Logo';

export function AuthCard({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[radial-gradient(ellipse_at_top,#FBF3E0_0%,#F7F5F0_60%)] px-4 py-10">
      <div className="w-full max-w-[420px]">
        <div className="mb-8 flex justify-center">
          <Link href="/" aria-label="Retour au site">
            <Logo />
          </Link>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-card sm:p-8">
          <h1 className="text-[22px] font-bold text-navy">{title}</h1>
          {description && <p className="mt-1 text-[14px] text-ink-muted">{description}</p>}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </main>
  );
}
