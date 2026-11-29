'use client';

import { MapPin } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { GeocodingSuggestion } from '@/app/api/geocode/route';
import { Input } from '@/components/ui/Field';
import { cn } from '@/lib/utils';

const DEBOUNCE_MS = 400;
const MIN_CHARS = 3;

interface AddressAutocompleteProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'onSelect'> {
  value: string;
  onChange: (value: string) => void;
  onSelect: (suggestion: GeocodingSuggestion) => void;
}

/**
 * Champ d'adresse avec suggestions OpenStreetMap (Côte d'Ivoire) :
 * frappe avec délai, navigation clavier, sélection qui remplit les champs du lieu.
 */
export function AddressAutocomplete({ value, onChange, onSelect, ...inputProps }: AddressAutocompleteProps) {
  const [suggestions, setSuggestions] = useState<GeocodingSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const listId = useRef(`addr-${Math.random().toString(36).slice(2, 9)}`).current;

  // Ferme la liste si on clique en dehors.
  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, []);

  // Recherche avec délai, uniquement sur la frappe utilisateur.
  useEffect(() => {
    if (!open || value.trim().length < MIN_CHARS) {
      setSuggestions([]);
      return;
    }
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/geocode?q=${encodeURIComponent(value.trim())}`);
        const data = (await response.json()) as { suggestions: GeocodingSuggestion[] };
        setSuggestions(data.suggestions);
        setActiveIndex(-1);
      } catch {
        setSuggestions([]);
      }
    }, DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [value, open]);

  const choose = (suggestion: GeocodingSuggestion) => {
    onSelect(suggestion);
    setSuggestions([]);
    setOpen(false);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (suggestions.length === 0) return;
      event.preventDefault();
      setActiveIndex((index) => {
        const next = event.key === 'ArrowDown' ? index + 1 : index - 1;
        return (next + suggestions.length) % suggestions.length;
      });
    } else if (event.key === 'Enter' && activeIndex >= 0 && suggestions[activeIndex]) {
      event.preventDefault();
      choose(suggestions[activeIndex]);
    } else if (event.key === 'Escape') {
      setOpen(false);
      setSuggestions([]);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <Input
        {...inputProps}
        role="combobox"
        aria-expanded={open && suggestions.length > 0}
        aria-controls={listId}
        aria-activedescendant={activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
        autoComplete="off"
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
          setOpen(true);
        }}
        onKeyDown={onKeyDown}
      />
      {open && suggestions.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-card"
        >
          {suggestions.map((suggestion, index) => (
            <li key={suggestion.id} role="option" id={`${listId}-${index}`} aria-selected={index === activeIndex}>
              <button
                type="button"
                onClick={() => choose(suggestion)}
                onMouseEnter={() => setActiveIndex(index)}
                className={cn(
                  'flex w-full items-start gap-2.5 px-4 py-2.5 text-left transition',
                  index === activeIndex ? 'bg-cream' : 'bg-white',
                )}
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block truncate text-[13.5px] font-medium text-ink">{suggestion.name}</span>
                  <span className="block truncate text-[12px] text-ink-muted">{suggestion.label}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
