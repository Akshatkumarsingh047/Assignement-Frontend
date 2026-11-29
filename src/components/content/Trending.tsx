'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useGetContentInfiniteQuery } from '@/store/contentApi';
import { useAppSelector } from '@/store/hooks';
import { CATEGORIES, CONTENT_TYPES, type Category } from '@/types/content';
import { EmptyState, ErrorState, FilterChips, PageHeading, SkeletonGrid } from '@/components/common/States';
import { ContentCard } from './ContentCard';
import { SourceNotices } from './SourceNotices';

const TOP = 3;

export function Trending() {
  const { t } = useTranslation();
  const preferred = useAppSelector((s) => s.preferences.categories);
  const [filter, setFilter] = useState<Category | 'mine'>('mine');
  const { currentData, isError, refetch } = useGetContentInfiniteQuery({
    sources: [...CONTENT_TYPES],
    categories: filter === 'mine' ? preferred : [filter],
    trending: true,
  });
  const page = currentData?.pages[0];

  return (
    <section>
      <PageHeading title={t('trending.title')} subtitle={t('trending.subtitle')} />
      <FilterChips
        label={t('trending.filter')}
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'mine', label: t('trending.mine') },
          ...CATEGORIES.map((c) => ({ value: c, label: t(`category.${c}`) })),
        ]}
      />
      {!page ? (
        isError ? <ErrorState onRetry={refetch} /> : <SkeletonGrid />
      ) : (
        <div className="space-y-8">
          <SourceNotices pages={[page]} onRetry={refetch} />
          {page.items.length === 0 && <EmptyState title={t('feed.empty')} hint={t('feed.emptyHint')} />}
          {CONTENT_TYPES.filter((type) => page.groups[type]?.length).map((type) => (
            <section key={type} aria-labelledby={`trending-${type}`} className="fade-in">
              <h2 id={`trending-${type}`} className="mb-3 text-lg font-semibold">
                {t(`type.${type}`)}
              </h2>
              <ol className="card-grid">
                {[...page.groups[type]!]
                  .sort((a, b) => b.popularity - a.popularity)
                  .slice(0, TOP)
                  .map((item, i) => (
                    <li key={item.id}>
                      <ContentCard item={item} rank={i + 1} />
                    </li>
                  ))}
              </ol>
            </section>
          ))}
        </div>
      )}
    </section>
  );
}
