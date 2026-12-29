import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { LANGUAGE_LIST, LANGUAGE_META } from '../../config/languages';
import { useTranslation } from '../../context/I18nContext';

export const LanguageSelector: React.FC = () => {
  const { lang, setLang } = useTranslation();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const current = LANGUAGE_META[lang];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={current.nativeName}
        className="inline-flex items-center gap-1.5 h-9 px-3 rounded-pill border border-border bg-surface-muted/70 hover:border-accent-border text-xs font-semibold text-text-primary transition-all duration-150 cursor-pointer active:scale-[0.98]"
      >
        <Globe className="w-3.5 h-3.5 text-accent shrink-0" />
        <span className="uppercase tracking-wide">{lang}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-text-muted transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Language"
          className="absolute end-0 mt-2 w-64 sm:w-72 rounded-xl bg-surface-elevated backdrop-blur-md border border-border-strong shadow-lg p-1.5 z-40 animate-hint-pop"
        >
          <div className="grid grid-cols-2 gap-1 max-h-80 overflow-y-auto scrollbar-hide">
            {LANGUAGE_LIST.map((item) => {
              const isSelected = item.code === lang;
              return (
                <button
                  key={item.code}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  dir={item.dir}
                  onClick={() => {
                    setOpen(false);
                    setLang(item.code);
                  }}
                  className={`px-2.5 py-2 rounded-lg text-start text-xs font-medium flex items-center justify-between gap-1.5 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-accent-soft-bg text-accent border border-accent-border font-semibold'
                      : 'text-text-primary hover:bg-surface-muted border border-transparent'
                  }`}
                >
                  <span className="truncate">{item.nativeName}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
