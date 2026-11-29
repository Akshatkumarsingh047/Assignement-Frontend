'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setFavorites } from '@/store/slices/favoritesSlice';
import { CONTENT_TYPES, type ContentType } from '@/types/content';
import { EmptyState, FilterChips, PageHeading, Spinner } from '@/components/common/States';
import { SortableGrid } from './SortableGrid';

export function Favorites() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const items = useAppSelector((s) => s.favorites.items);
  const hydrated = useAppSelector((s) => s.ui.hydrated);
  const [filter, setFilter] = useState<ContentType | 'all'>('all');
  const visible = filter === 'all' ? items : items.filter((i) => i.type === filter);

  return (
    <section>
      <PageHeading title={t('favorites.title')} subtitle={t('favorites.subtitle')} />
      {!hydrated ? (
        <Spinner />
      ) : items.length === 0 ? (
        <EmptyState title={t('favorites.empty')} hint={t('favorites.emptyHint')}>
          <Link href="/" className="btn mt-2">
            {t('nav.feed')}
          </Link>
        </EmptyState>
      ) : (
        <>
          <FilterChips
            label={t('favorites.filter')}
            value={filter}
            onChange={setFilter}
            options={(['all', ...CONTENT_TYPES] as const).map((v) => ({ value: v, label: t(`type.${v}`) }))}
          />
          {visible.length === 0 ? (
            <EmptyState title={t('favorites.empty')} hint={t('favorites.emptyHint')} />
          ) : (
            <SortableGrid
              items={visible}
              onReorder={(ids) => {
                // Reorder only the visible subset; hidden favourites keep their slots.
                const byId = new Map(items.map((i) => [i.id, i]));
                const shown = new Set(ids);
                let next = 0;
                dispatch(setFavorites(items.map((i) => (shown.has(i.id) ? byId.get(ids[next++])! : i))));
              }}
            />
          )}
        </>
      )}
    </section>
  );
}
