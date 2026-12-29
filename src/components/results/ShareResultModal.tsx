import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, Send, Share2, X } from 'lucide-react';
import { useTranslation } from '../../context/I18nContext';
import { Button } from '../ui';

interface ShareResultModalProps {
  open: boolean;
  onClose: () => void;
  imageDataUrl: string | null;
  shareText: string;
  shareUrl: string;
  fileName: string;
}

export const ShareResultModal: React.FC<ShareResultModalProps> = ({
  open,
  onClose,
  imageDataUrl,
  shareText,
  shareUrl,
  fileName,
}) => {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleDownload = () => {
    if (!imageDataUrl) return;
    const link = document.createElement('a');
    link.href = imageDataUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopy = async () => {
    const fullText = `${shareText}\n${shareUrl}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for restricted clipboard environments
      const textarea = document.createElement('textarea');
      textarea.value = fullText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(
    shareUrl
  )}&text=${encodeURIComponent(shareText)}`;

  const xHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    shareText
  )}&url=${encodeURIComponent(shareUrl)}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('results.share.modalTitle')}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm animate-page-enter"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-xl bg-surface border border-border-strong shadow-lg p-5 sm:p-6 space-y-4 animate-hint-pop"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Share2 className="w-4 h-4 text-accent" />
            <h2 className="text-base font-bold text-text-primary">
              {t('results.share.modalTitle')}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-md text-text-muted hover:text-text-primary hover:bg-surface-muted transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Preview of generated 1200x630 PNG card */}
        <div className="aspect-[1200/630] w-full rounded-lg overflow-hidden border border-border bg-surface-muted flex items-center justify-center">
          {imageDataUrl ? (
            <img
              src={imageDataUrl}
              alt={t('results.share.modalTitle')}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-xs text-text-muted">
              {t('results.share.generating')}
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <Button
            variant="primary"
            size="md"
            fullWidth
            onClick={handleDownload}
            disabled={!imageDataUrl}
          >
            <Download className="w-4 h-4" />
            {t('results.share.downloadPng')}
          </Button>

          <Button variant="secondary" size="md" fullWidth onClick={handleCopy}>
            {copied ? (
              <>
                <Check className="w-4 h-4 text-success-text" />
                <span className="text-success-text">{t('results.share.copied')}</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>{t('results.share.copyText')}</span>
              </>
            )}
          </Button>
        </div>

        {/* Quick social links */}
        <div className="grid grid-cols-2 gap-2.5 pt-1 border-t border-border/70">
          <a
            href={telegramHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-md border border-border bg-surface-muted/60 text-text-primary hover:border-accent-border hover:bg-accent-soft-bg transition-all active:scale-[0.98]"
          >
            <Send className="w-3.5 h-3.5 text-accent" />
            <span>{t('results.share.shareTelegram')}</span>
          </a>

          <a
            href={xHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-md border border-border bg-surface-muted/60 text-text-primary hover:border-accent-border hover:bg-accent-soft-bg transition-all active:scale-[0.98]"
          >
            <span className="font-bold text-accent leading-none">𝕏</span>
            <span>{t('results.share.shareX')}</span>
          </a>
        </div>
      </div>
    </div>
  );
};
