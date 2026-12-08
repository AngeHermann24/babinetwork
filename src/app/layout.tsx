import type { Metadata, Viewport } from 'next';
import { Poppins } from 'next/font/google';
import { SITE_URL } from '@/lib/env';
import './globals.css';

const poppins = Poppins({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-poppins',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Babi network – L'agenda networking",
    template: '%s · Babi network',
  },
  description:
    "L'agenda des événements networking à Abidjan : conférences, afterworks, forums. Ajoutez-les à votre agenda en un clic.",
  applicationName: 'Babi network',
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    siteName: 'Babi network',
    title: "Babi network – L'agenda networking",
    description: 'Abidjan • Prochains événements networking',
    images: [{ url: '/images/og-image.png', width: 1200, height: 630, alt: 'Babi network' }],
  },
  twitter: { card: 'summary_large_image', images: ['/images/og-image.png'] },
  icons: { icon: '/icon.png' },
};

export const viewport: Viewport = {
  themeColor: '#FFFDF8',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={poppins.variable}>
      <body>{children}</body>
    </html>
  );
}
