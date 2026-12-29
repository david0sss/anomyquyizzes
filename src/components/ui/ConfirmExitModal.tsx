import React, { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import { useTranslation } from '../../context/I18nContext';
import { Button } from './Button';

export interface ConfirmExitModalProps {
  open: boolean;
  title?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ConfirmExitModal: React.FC<ConfirmExitModalProps> = ({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onCancel,
  onConfirm,
}) => {
  const { t } = useTranslation();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title ?? t('exitModal.title')}
      onClick={onCancel}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-xl bg-surface border border-border-strong shadow-lg p-6 space-y-5 animate-hint-pop"
      >
        <div className="flex items-start gap-3.5">
          <span className="w-10 h-10 rounded-full bg-accent-soft-bg border border-accent-border text-accent flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </span>
          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-bold text-text-primary leading-snug">
              {title ?? t('exitModal.title')}
            </h2>
            <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
              {description ?? t('exitModal.description')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <Button
            variant="secondary"
            size="md"
            fullWidth
            onClick={onCancel}
            className="min-h-[44px]"
          >
            {cancelLabel ?? t('exitModal.cancel')}
          </Button>
          <Button
            variant="danger"
            size="md"
            fullWidth
            onClick={onConfirm}
            className="min-h-[44px]"
          >
            {confirmLabel ?? t('exitModal.confirm')}
          </Button>
        </div>
      </div>
    </div>
  );
};
