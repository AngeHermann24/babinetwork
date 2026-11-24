import { CalendarSheetProvider } from '@/components/AddToCalendarSheet';
import { PublicShell } from '@/components/PublicShell';
import { ToastProvider } from '@/components/Toast';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <CalendarSheetProvider>
        <PublicShell>{children}</PublicShell>
      </CalendarSheetProvider>
    </ToastProvider>
  );
}
