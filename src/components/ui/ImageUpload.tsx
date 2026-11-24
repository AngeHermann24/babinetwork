'use client';

import { ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { useToast } from '@/components/Toast';
import { uploadImage } from '@/lib/storage';
import { cn } from '@/lib/utils';

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  /** Dossier de destination dans le bucket (ex. : 'events', 'organizers' ou l'id du membre). */
  folder: string;
  /** Bucket Storage (défaut : event-images). */
  bucket?: string;
  label: string;
  hint?: string;
  variant?: 'cover' | 'logo';
  error?: string;
}

export function ImageUpload({ value, onChange, folder, bucket, label, hint, variant = 'cover', error }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const toast = useToast();

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      onChange(await uploadImage(file, folder, bucket));
      toast.success('Image envoyée');
    } catch (err) {
      toast.error('Échec de l’envoi', err instanceof Error ? err.message : undefined);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const isLogo = variant === 'logo';

  return (
    <div>
      <p id={`${id}-label`} className="mb-1.5 text-[13px] font-medium text-ink">
        {label}
      </p>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void handleFile(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          'relative flex items-center gap-4 rounded-2xl border-2 border-dashed p-3 transition',
          dragging ? 'border-gold bg-gold-50' : error ? 'border-red-300' : 'border-gray-300 bg-gray-50/60',
        )}
      >
        <div
          className={cn(
            'relative shrink-0 overflow-hidden bg-white',
            isLogo ? 'h-16 w-16 rounded-full border border-gray-200' : 'aspect-[16/9] w-40 rounded-xl border border-gray-200',
          )}
        >
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="Aperçu" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-gray-300">
              <ImagePlus className="h-7 w-7" aria-hidden="true" />
            </div>
          )}
          {uploading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/70">
              <Loader2 className="h-6 w-6 animate-spin text-gold" aria-label="Envoi en cours" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-gray-300 bg-white px-4 text-[13px] font-semibold text-ink transition hover:border-gold/60 hover:bg-gold-50 disabled:opacity-60"
              aria-describedby={`${id}-label`}
            >
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
              {value ? 'Remplacer' : 'Choisir une image'}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                disabled={uploading}
                className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-red-600 transition hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Retirer
              </button>
            )}
          </div>
          <p className="text-[12px] text-ink-muted">{hint ?? 'JPG, PNG, WebP ou AVIF — 5 Mo max. Glissez-déposez ou cliquez.'}</p>
          {error && (
            <p className="text-[12px] font-medium text-red-600" role="alert">
              {error}
            </p>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
      </div>
    </div>
  );
}
