import { createApi, fetchBaseQuery, type FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import { interleave } from '@/lib/content';
import type { Category, ContentItem, ContentPage, ContentType } from '@/types/content';

export const ENDPOINTS: Record<ContentType, string> = {
  news: 'news',
  movie: 'recommendations',
  social: 'social',
};

export interface ContentArgs {
  sources: ContentType[];
  categories: Category[];
  hashtags?: string[];
  boost?: Category[];
  q?: string;
  trending?: boolean;
}

export interface CombinedPage {
  /** Items grouped by provider. */
  groups: Partial<Record<ContentType, ContentItem[]>>;
  /** The same items mixed into one list. */
  items: ContentItem[];
  /** Providers that still have more pages; only these are requested next. */
  more: ContentType[];
  /** Providers whose request failed. */
  failed: ContentType[];
  /** Providers that fell back to sample data after a live API error. */
  degraded: ContentType[];
  origins: Partial<Record<ContentType, ContentPage['origin']>>;
}

function toSearchParams(args: ContentArgs, page: number): string {
  const params = new URLSearchParams({ page: String(page), categories: args.categories.join(',') });
  if (args.hashtags?.length) params.set('hashtags', args.hashtags.join(','));
  if (args.boost?.length) params.set('boost', args.boost.join(','));
  if (args.q) params.set('q', args.q);
  if (args.trending) params.set('trending', '1');
  return params.toString();
}

const rawBaseQuery = fetchBaseQuery({
  // An absolute base keeps requests valid in non-browser test environments too.
  baseUrl: typeof window === 'undefined' ? 'http://localhost/api/' : `${window.location.origin}/api/`,
  fetchFn: (...args) => fetch(...args),
});

export const contentApi = createApi({
  reducerPath: 'contentApi',
  baseQuery: rawBaseQuery,
  keepUnusedDataFor: 300,
  endpoints: (build) => ({
    /**
     * One infinite query across all enabled providers. A single provider failing does not
     * fail the page; only a total failure surfaces as an error.
     */
    getContent: build.infiniteQuery<CombinedPage, ContentArgs, { page: number; sources: ContentType[] | null }>({
      infiniteQueryOptions: {
        initialPageParam: { page: 1, sources: null },
        getNextPageParam: (lastPage, _all, lastParam) =>
          lastPage.more.length ? { page: lastParam.page + 1, sources: lastPage.more } : undefined,
      },
      async queryFn({ queryArg, pageParam }, _api, _extra, baseQuery) {
        const sources = pageParam.sources ?? queryArg.sources;
        const search = toSearchParams(queryArg, pageParam.page);
        const results = await Promise.all(
          sources.map(async (type) => ({ type, ...(await baseQuery(`${ENDPOINTS[type]}?${search}`)) })),
        );
        if (results.length && results.every((r) => r.error)) {
          return { error: results[0].error as FetchBaseQueryError };
        }
        const page: CombinedPage = { groups: {}, items: [], more: [], failed: [], degraded: [], origins: {} };
        for (const result of results) {
          if (result.error) {
            page.failed.push(result.type);
            continue;
          }
          const data = result.data as ContentPage;
          page.groups[result.type] = data.items;
          page.origins[result.type] = data.origin;
          if (data.hasMore) page.more.push(result.type);
          if (data.degraded) page.degraded.push(result.type);
        }
        page.items = interleave(...Object.values(page.groups));
        return { data: page };
      },
    }),
  }),
});

export const { useGetContentInfiniteQuery } = contentApi;
