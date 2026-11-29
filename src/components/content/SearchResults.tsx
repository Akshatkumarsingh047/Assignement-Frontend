'use client';

import { skipToken } from '@reduxjs/toolkit/query/react';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDebounce } from '@/hooks/useDebounce';
import { useGetContentInfiniteQuery } from '@/store/contentApi';
import { useAppSelector } from '@/store/hooks';
import { CONTENT_TYPES, type ContentType } from '@/types/content';
import { InfiniteScroll } from '@/components/common/InfiniteScroll';
import { EmptyState, ErrorState, FilterChips, PageHeading, SkeletonGrid } from '@/components/common/States';
import { ContentCard } from './ContentCard';
import { SourceNotices } from './SourceNotices';

export const SEARCH_DELAY_MS = 400;

export function SearchResults() {
  const { t } = useTranslation();
  const input = useAppSelector((s) => s.search.input).trim();
  const categories = useAppSelector((s) => s.preferences.categories);
  // Starts empty so even the first keystroke waits for the user to pause.
  const query = useDebounce(input, SEARCH_DELAY_MS, '');
  const [filter, setFilter] = useState<ContentType | 'all'>('all');

  const { currentData, isError, refetch, hasNextPage, fetchNextPage, isFetchingNextPage, isFetchNextPageError } =
    useGetContentInfiniteQuery(
      query
        ? { sources: filter === 'all' ? [...CONTENT_TYPES] : [filter], categories, q: query }
        : skipToken,
    );
  const loadMore = useCallback(() => void fetchNextPage(), [fetchNextPage]);
  const waiting = query !== input || (!currentData && !isError);
  const items = currentData?.pages.flatMap((p) => p.items) ?? [];

  return (
    <section>
      <PageHeading title={t('search.title', { query: input })} />
      <FilterChips
        label={t('favorites.filter')}
        value={filter}
        onChange={setFilter}
        options={(['all', ...CONTENT_TYPES] as const).map((v) => ({ value: v, label: t(`type.${v}`) }))}
      />
      {waiting ? (
        <>
          <p className="sr-only" aria-live="polite">{t('search.typing')}</p>
          <SkeletonGrid />
        </>
      ) : isError && !currentData ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <>
          <SourceNotices pages={currentData?.pages ?? []} onRetry={refetch} />
          {items.length === 0 ? (
            <EmptyState title={t('search.empty')} hint={t('search.emptyHint')} />
          ) : (
            <>
              <ul className="card-grid fade-in">
                {items.map((item) => (
                  <li key={item.id}>
                    <ContentCard item={item} />
                  </li>
                ))}
              </ul>
              <InfiniteScroll
                hasMore={hasNextPage}
                loading={isFetchingNextPage}
                failed={isFetchNextPageError}
                onLoadMore={loadMore}
              />
            </>
          )}
        </>
      )}
    </section>
  );
}
