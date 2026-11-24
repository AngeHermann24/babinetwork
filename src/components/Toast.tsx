'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Check, Info, X } from 'lucide-react';
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

type ToastVariant = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  title: string;
  description?: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  toast: (toast: { title: string; description?: string; variant?: ToastVariant; duration?: number }) => void;
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const styles: Record<ToastVariant, { container: string; icon: string; Icon: typeof Check }> = {
  success: { container: 'border-green-200 bg-green-50 text-green-900', icon: 'bg-green-600 text-white', Icon: Check },
  error: { container: 'border-red-200 bg-red-50 text-red-900', icon: 'bg-red-600 text-white', Icon: AlertCircle },
  info: { container: 'border-navy-100 bg-white text-navy', icon: 'bg-navy text-white', Icon: Info },
};

export function ToastProvider({
  children,
  position = 'top',
}: {
  children: React.ReactNode;
  position?: 'top' | 'bottom-right';
}) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const counter = useRef(0);

  const dismiss = useCallback((id: number) => setToasts((current) => current.filter((t) => t.id !== id)), []);

  const toast = useCallback<ToastContextValue['toast']>(
    ({ title, description, variant = 'success', duration = 3000 }) => {
      const id = ++counter.current;
      setToasts((current) => [...current.slice(-2), { id, title, description, variant }]);
      window.setTimeout(() => dismiss(id), duration);
    },
    [dismiss],
  );

  const value = useMemo<ToastContextValue>(
    () => ({
      toast,
      success: (title, description) => toast({ title, description, variant: 'success' }),
      error: (title, description) => toast({ title, description, variant: 'error', duration: 5000 }),
    }),
    [toast],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className={cn(
          'pointer-events-none fixed z-[70] flex flex-col gap-2',
          position === 'top'
            ? 'inset-x-0 top-[max(1rem,env(safe-area-inset-top))] items-center px-4'
            : 'bottom-4 right-4 left-4 items-end sm:left-auto',
        )}
      >
        <AnimatePresence initial={false}>
          {toasts.map(({ id, title, description, variant }) => {
            const { container, icon, Icon } = styles[variant];
            return (
              <motion.div
                key={id}
                layout
                initial={{ opacity: 0, y: position === 'top' ? -16 : 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: position === 'top' ? -12 : 12, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                role={variant === 'error' ? 'alert' : 'status'}
                className={cn(
                  'pointer-events-auto flex max-w-sm items-center gap-3 rounded-full border py-2 pl-2 pr-3 shadow-soft',
                  container,
                )}
              >
                <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-full', icon)}>
                  <Icon className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[14px] font-semibold leading-tight">{title}</span>
                  {description && <span className="block text-[12px] leading-snug opacity-80">{description}</span>}
                </span>
                <button
                  type="button"
                  onClick={() => dismiss(id)}
                  className="ml-1 rounded-full p-1 opacity-60 transition hover:opacity-100"
                  aria-label="Fermer la notification"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast doit être utilisé dans un <ToastProvider>');
  return context;
}
