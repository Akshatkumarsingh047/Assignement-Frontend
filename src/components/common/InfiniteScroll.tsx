'use client';

import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Spinner } from './States';

interface Props {
  hasMore: boolean;
  loading: boolean;
  failed: boolean;
  onLoadMore: () => void;
}

/** Loads the next page as the end nears, with a button for keyboard users and old browsers. */
export function InfiniteScroll({ hasMore, loading, failed, onLoadMore }: Props) {
  const { t } = useTranslation();
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = sentinel.current;
    // After a failure, wait for an explicit retry instead of looping on a broken request.
    if (!node || !hasMore || loading || failed || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          onLoadMore();
        }
      },
      { rootMargin: '300px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loading, failed, onLoadMore]);

  if (!hasMore) return <p className="py-8 text-center text-sm text-muted">{t('state.end')}</p>;
  return (
    <div ref={sentinel} className="flex flex-col items-center gap-2 py-6">
      {failed && (
        <p role="alert" className="text-sm text-danger">
          {t('state.error')}
        </p>
      )}
      {loading ? (
        <Spinner />
      ) : (
        <button type="button" className="btn-secondary" onClick={onLoadMore}>
          {failed ? t('state.retry') : t('state.more')}
        </button>
      )}
    </div>
  );
}
