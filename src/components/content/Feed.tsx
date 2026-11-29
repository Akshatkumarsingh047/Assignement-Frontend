'use client';

import { ArrowUp, RotateCcw } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { applyOrder, uniqueById } from '@/lib/content';
import { useGetContentInfiniteQuery } from '@/store/contentApi';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { resetOrder, revealPosts, setOrder } from '@/store/slices/feedSlice';
import { InfiniteScroll } from '@/components/common/InfiniteScroll';
import { EmptyState, ErrorState, PageHeading, SkeletonGrid } from '@/components/common/States';
import { SortableGrid } from './SortableGrid';
import { SourceNotices } from './SourceNotices';

export function Feed() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { categories, sources, hashtags } = useAppSelector((s) => s.preferences);
  const { order, live, pending } = useAppSelector((s) => s.feed);
  const favorites = useAppSelector((s) => s.favorites.items);
  // Snapshot of the user's taste: favouriting a card must not reshuffle the visible feed.
  const [boost] = useState(() => [...new Set(favorites.filter((f) => f.type === 'movie').map((f) => f.category))]);

  const { data, isLoading, isFetching, isError, isFetchingNextPage, isFetchNextPageError, hasNextPage, fetchNextPage, refetch } =
    useGetContentInfiniteQuery({ sources, categories, hashtags, boost });

  const items = useMemo(() => {
    const fetched = data?.pages.flatMap((page) => page.items) ?? [];
    return applyOrder(uniqueById([...live, ...fetched]), order);
  }, [data, live, order]);

  const loadMore = useCallback(() => void fetchNextPage(), [fetchNextPage]);

  return (
    <section>
      <PageHeading title={t('feed.title')} subtitle={t('feed.subtitle')}>
        {order.length > 0 && (
          <button type="button" className="btn-secondary" onClick={() => dispatch(resetOrder())}>
            <RotateCcw className="size-4" aria-hidden />
            {t('feed.resetOrder')}
          </button>
        )}
      </PageHeading>

      {pending.length > 0 && (
        <div className="sticky top-20 z-30 mb-4 flex justify-center">
          <button type="button" className="btn fade-in rounded-full shadow-lg" onClick={() => dispatch(revealPosts())}>
            <ArrowUp className="size-4" aria-hidden />
            {t('feed.newPosts', { total: pending.length })}
          </button>
        </div>
      )}

      {isLoading ? (
        <SkeletonGrid />
      ) : isError && !data ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <>
          <SourceNotices pages={data?.pages ?? []} onRetry={refetch} />
          {items.length === 0 && !isFetching ? (
            <EmptyState title={t('feed.empty')} hint={t('feed.emptyHint')} />
          ) : (
            <>
              <SortableGrid
                items={items}
                onReorder={(ids) => {
                  // Keep saved positions for items that are not currently loaded.
                  const visible = new Set(ids);
                  dispatch(setOrder([...ids, ...order.filter((id) => !visible.has(id))]));
                }}
              />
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
