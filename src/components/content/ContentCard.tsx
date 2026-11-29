'use client';

import { Film, Heart, MessageCircle, Newspaper, Play } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ContentItem } from '@/types/content';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { toggleFavorite } from '@/store/slices/favoritesSlice';
import { CoverImage } from './CoverImage';
import { DetailDialog } from './DetailDialog';

const ICONS = { news: Newspaper, movie: Film, social: MessageCircle };

interface Props {
  item: ContentItem;
  /** Slot for the drag handle when the card is reorderable. */
  handle?: React.ReactNode;
  rank?: number;
}

export function ContentCard({ item, handle, rank }: Props) {
  const { t, i18n } = useTranslation();
  const dispatch = useAppDispatch();
  const favorite = useAppSelector((s) => s.favorites.items.some((f) => f.id === item.id));
  const [open, setOpen] = useState(false);
  const Icon = ICONS[item.type];
  const social = item.type === 'social';
  const date = new Date(item.publishedAt);

  return (
    <article
      aria-label={item.title}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="relative bg-red-800 aspect-video overflow-hidden ">
        <CoverImage item={item} className="size-full object-cover transition duration-500 group-hover:scale-105" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-2.5 py-1 text-xs font-semibold text-white">
          <Icon className="size-3.5" aria-hidden />
          {rank !== undefined && <span>#{rank}</span>}
          {t(`type.${item.type}`)}
        </span>
        {handle && <div className="absolute right-3 top-3">{handle}</div>}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted">
          <span className="font-semibold uppercase tracking-wide text-accent">{t(`category.${item.category}`)}</span>
          <span className="truncate">{item.source}</span>
          {date.getTime() > 0 && (
            <time dateTime={item.publishedAt}>
              {date.toLocaleDateString(i18n.language, { day: 'numeric', month: 'short' })}
            </time>
          )}
        </p>
        <h3 className={social ? 'line-clamp-4 text-base' : 'line-clamp-2 text-base font-semibold leading-snug'}>
          {item.title}
        </h3>
        {social ? (
          <p className="text-sm text-accent">{item.hashtags?.map((tag) => `#${tag}`).join(' ')}</p>
        ) : (
          <p className="line-clamp-3 text-sm text-muted">{item.description}</p>
        )}
        <div className="mt-auto flex items-center justify-between pt-2">
          <button type="button" className="btn" onClick={() => setOpen(true)}>
            {item.type === 'movie' && <Play className="size-4" aria-hidden />}
            {t(`card.${item.type}`)}
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-pressed={favorite}
            aria-label={t(favorite ? 'card.unfavorite' : 'card.favorite', { title: item.title })}
            onClick={() => dispatch(toggleFavorite(item))}
          >
            <Heart className={`size-5 transition ${favorite ? 'scale-110 fill-danger text-danger' : ''}`} aria-hidden />
          </button>
        </div>
      </div>
      {open && <DetailDialog item={item} onClose={() => setOpen(false)} />}
    </article>
  );
}
