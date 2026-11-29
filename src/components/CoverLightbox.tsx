'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Expand, X } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useFocusTrap } from '@/hooks/useFocusTrap';

/** Aperçu du visuel officiel sur la carte ; clic → consultation intégrale (formats carré et portrait respectés). */
export function CoverLightbox({ src, title }: { src: string; title: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, open, () => setOpen(false));

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="relative z-10 mt-4 block w-full overflow-hidden rounded-2xl bg-cream"
        aria-label={`Voir le visuel de « ${title} » en grand`}
      >
        <span className="relative block h-44 md:h-52">
          <Image
            src={src}
            alt=""
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="object-contain"
          />
        </span>
        <span className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-navy shadow-soft">
          <Expand className="h-4 w-4" aria-hidden="true" />
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              className="absolute inset-0 bg-[#0B1220]/80"
              onClick={() => setOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              aria-hidden="true"
            />
            <motion.div
              ref={ref}
              role="dialog"
              aria-modal="true"
              aria-label={`Visuel officiel de ${title}`}
              className="relative flex h-[85dvh] w-full max-w-3xl flex-col"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            >
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="absolute -top-2 right-0 z-10 flex h-10 w-10 -translate-y-full items-center justify-center rounded-full bg-white text-navy shadow-soft transition hover:bg-cream"
                aria-label="Fermer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="relative min-h-0 flex-1">
                <Image
                  src={src}
                  alt={`Visuel officiel de ${title}`}
                  fill
                  sizes="(min-width: 768px) 768px, 100vw"
                  className="object-contain"
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
