'use client';

import { X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { safeUrl } from '@/lib/content';
import type { ContentItem } from '@/types/content';
import { CoverImage } from './CoverImage';

/** Native modal dialog: the browser provides focus trapping and Escape to close. */
export function DetailDialog({ item, onClose }: { item: ContentItem; onClose: () => void }) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const url = safeUrl(item.url);
  // Captured on first render, before focus moves into the dialog.
  const [opener] = useState(() => document.activeElement as HTMLElement | null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) {
      if (dialog.showModal) dialog.showModal();
      else dialog.setAttribute('open', '');
    }
    return () => opener?.focus();
  }, [opener]);

  return createPortal(
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto max-h-[90vh] w-[min(36rem,calc(100%-2rem))] overflow-y-auto rounded-2xl border border-border bg-surface p-0 text-text backdrop:bg-black/60"
    >
      <div className="fade-in">
        <div className="relative">
          <CoverImage item={item} className="aspect-video w-full object-cover" />
          <button
            type="button"
            className="icon-btn absolute right-3 top-3 bg-black/70 text-white hover:bg-black"
            aria-label={t('dialog.close')}
            onClick={onClose}
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <div className="space-y-3 p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-accent">
            {t(`category.${item.category}`)} · {item.source}
          </p>
          <h2 id={titleId} className="text-xl font-bold">
            {item.title}
          </h2>
          {item.description !== item.title && <p className="text-sm leading-relaxed text-muted">{item.description}</p>}
          {url ? (
            <div className="flex flex-wrap gap-3">
              {item.type === 'movie' && (
                <a
                  className="btn"
                  target="_blank"
                  rel="noopener noreferrer"
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${item.title} trailer`)}`}
                >
                  {t('dialog.trailer')}
                </a>
              )}
              <a className="btn-secondary" target="_blank" rel="noopener noreferrer" href={url}>
                {t('dialog.original')}
              </a>
            </div>
          ) : (
            <p className="rounded-lg bg-surface-2 p-3 text-sm">{t('dialog.sample')}</p>
          )}
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
