import { normalizeHashtag } from '@/lib/content';
import { CATEGORIES, type Category } from '@/types/content';

export const PAGE_SIZE = 6;

export interface ContentQuery {
  categories: Category[];
  hashtags: string[];
  /** Categories inferred from the user's favourites, used to rank recommendations. */
  boost: Category[];
  q: string;
  page: number;
  trending: boolean;
}

const isCategory = (value: string): value is Category =>
  (CATEGORIES as readonly string[]).includes(value);

const csv = (value: string | null) => (value ? value.split(',').filter(Boolean) : []);

/** Validates and clamps every query parameter before it reaches a provider. */
export function parseQuery(url: string): ContentQuery {
  const params = new URL(url).searchParams;
  const page = Number.parseInt(params.get('page') ?? '1', 10);
  return {
    categories: [...new Set(csv(params.get('categories')).filter(isCategory))],
    boost: [...new Set(csv(params.get('boost')).filter(isCategory))],
    hashtags: csv(params.get('hashtags'))
      .map(normalizeHashtag)
      .filter((tag): tag is string => tag !== null)
      .slice(0, 10),
    q: (params.get('q') ?? '').trim().slice(0, 100),
    page: Number.isFinite(page) ? Math.min(Math.max(page, 1), 50) : 1,
    trending: params.get('trending') === '1',
  };
}
