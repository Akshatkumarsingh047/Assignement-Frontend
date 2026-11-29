import { interleave, matchesQuery } from '@/lib/content';
import { CATEGORIES, type ContentItem, type ContentPage, type ContentType } from '@/types/content';
import { PAGE_SIZE, type ContentQuery } from './params';
import { SAMPLE } from './sampleData';

/** Filters, ranks and paginates the bundled data the same way the live providers behave. */
export function samplePage(type: ContentType, query: ContentQuery): ContentPage {
  const { categories, hashtags, boost, q, page, trending } = query;
  const wanted = categories.length ? categories : [...CATEGORIES];
  let items: ContentItem[];

  if (q) {
    // Search spans every category, not just the preferred ones.
    items = SAMPLE[type].filter((item) => matchesQuery(item, q));
  } else if (trending) {
    items = SAMPLE[type]
      .filter((item) => wanted.includes(item.category))
      .sort((a, b) => b.popularity - a.popularity);
  } else {
    // Social posts also match followed hashtags, even outside the chosen categories.
    const matched = SAMPLE[type].filter(
      (item) =>
        wanted.includes(item.category) ||
        (type === 'social' && item.hashtags?.some((tag) => hashtags.includes(tag))),
    );
    items = interleave(...CATEGORIES.map((c) => matched.filter((item) => item.category === c)));
    const isBoosted = (item: ContentItem) =>
      (type === 'movie' && boost.includes(item.category)) ||
      (type === 'social' && !!item.hashtags?.some((tag) => hashtags.includes(tag)));
    items = [...items.filter(isBoosted), ...items.filter((item) => !isBoosted(item))];
  }

  const start = (page - 1) * PAGE_SIZE;
  return {
    items: items.slice(start, start + PAGE_SIZE),
    page,
    hasMore: start + PAGE_SIZE < items.length,
    origin: 'sample',
  };
}
