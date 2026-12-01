import type { Metadata } from 'next';
import { APROPOS_DEFAULTS, APROPOS_KEYS, getSiteContent } from '@/lib/content';

export const metadata: Metadata = {
  title: 'À propos',
  description:
    'Babi network est une communauté dédiée au networking, aux rencontres professionnelles et au partage d’opportunités à Abidjan.',
};

export const revalidate = 300;

export default async function AboutPage() {
  const stored = await getSiteContent(APROPOS_KEYS);
  const text = (key: (typeof APROPOS_KEYS)[number]) =>
    stored[key]?.trim() ? stored[key] : APROPOS_DEFAULTS[key];
  const points = text('apropos_points').split('\n').map((line) => line.trim()).filter(Boolean);

  return (
    <main className="px-4 pb-10 pt-8 md:mx-auto md:max-w-3xl md:px-8 md:pb-16 md:pt-14">
      <div className="text-center">
        <h1 className="text-[27px] font-bold leading-tight tracking-[-0.01em] text-navy md:text-[42px]">
          À propos
        </h1>
      </div>

      <div className="mt-6 rounded-3xl bg-cream px-6 py-8 md:mt-8">
        <p className="text-[15px] leading-relaxed text-ink">{text('apropos_intro')}</p>
        <ul className="mt-4 list-disc space-y-1 pl-5 text-[15px] leading-relaxed text-ink marker:text-gold">
          {points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <p className="mt-4 text-[15px] leading-relaxed text-ink-muted">{text('apropos_outro')}</p>
      </div>
    </main>
  );
}
