import type { Metadata } from 'next';
import { ToastProvider } from '@/components/Toast';

export const metadata: Metadata = {
  title: { default: 'Back-office', template: '%s · Back-office Babi network' },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider position="bottom-right">
      <div className="min-h-dvh bg-[#F7F5F0]">{children}</div>
    </ToastProvider>
  );
}
