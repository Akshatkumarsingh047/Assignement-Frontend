'use client';

import { useTranslation } from 'react-i18next';
import type { CombinedPage } from '@/store/contentApi';
import type { ContentType } from '@/types/content';

/** Tells the user when sources failed, fell back, or are serving sample data. */
export function SourceNotices({ pages, onRetry }: { pages: CombinedPage[]; onRetry: () => void }) {
  const { t } = useTranslation();
  const collect = (pick: (p: CombinedPage) => ContentType[]) =>
    [...new Set(pages.flatMap(pick))].map((type) => t(`type.${type}`)).join(', ');
  const failed = collect((p) => p.failed);
  const degraded = collect((p) => p.degraded);
  const sample = collect((p) =>
    (Object.keys(p.origins) as ContentType[]).filter((k) => p.origins[k] === 'sample' && !p.degraded.includes(k)),
  );

  return (
    <>
      {failed && (
        <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-warn-bg px-4 py-3 text-sm text-warn-text">
          <span>{t('state.partial', { sources: failed })}</span>
          <button type="button" className="font-semibold underline" onClick={onRetry}>
            {t('state.retry')}
          </button>
        </div>
      )}
      {degraded && (
        <p role="status" className="mb-4 rounded-xl bg-warn-bg px-4 py-3 text-sm text-warn-text">
          {t('state.degraded', { sources: degraded })}
        </p>
      )}
      {sample && <p className="mb-4 text-xs text-muted">{t('state.sample', { sources: sample })}</p>}
    </>
  );
}
