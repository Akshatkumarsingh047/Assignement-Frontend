import { interleave, safeUrl, uniqueById } from '@/lib/content';
import { CATEGORIES, type Category, type ContentItem, type ContentPage } from '@/types/content';
import { PAGE_SIZE, type ContentQuery } from './params';

/** NewsAPI has no "finance" category; "business" is the closest match. */
const NEWS_CATEGORY: Record<Category, string> = {
  technology: 'technology',
  sports: 'sports',
  finance: 'business',
  entertainment: 'entertainment',
  health: 'health',
  science: 'science',
};

export interface NewsArticle {
  title: string | null;
  description: string | null;
  url: string | null;
  urlToImage: string | null;
  publishedAt: string;
  source: { name: string | null };
}

export function toNewsItem(article: NewsArticle, category: Category, rank: number): ContentItem | null {
  const url = safeUrl(article.url);
  // NewsAPI returns "[Removed]" placeholders for withdrawn articles.
  if (!url || !article.title || article.title === '[Removed]') return null;
  const image = safeUrl(article.urlToImage);
  return {
    id: `news-${url}`,
    type: 'news',
    category,
    title: article.title,
    description: article.description ?? '',
    imageUrl: image?.startsWith('https:') ? image : `/api/cover?category=${category}&type=news&seed=${rank}`,
    url,
    source: article.source.name ?? 'NewsAPI',
    publishedAt: article.publishedAt,
    popularity: Math.max(0, 100 - rank * 3),
  };
}

async function request(path: string, params: Record<string, string>, apiKey: string) {
  const url = new URL(`https://newsapi.org/v2/${path}`);
  url.search = new URLSearchParams(params).toString();
  // The key travels in a header so it never appears in URLs or logs.
  const response = await fetch(url, {
    headers: { 'X-Api-Key': apiKey },
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`NewsAPI responded ${response.status}`);
  return (await response.json()) as { articles: NewsArticle[]; totalResults: number };
}

export async function liveNews(query: ContentQuery, apiKey: string): Promise<ContentPage> {
  const { q, page, categories } = query;
  const wanted = categories.length ? categories : [...CATEGORIES];
  // Split the page budget across categories to keep each feed page a similar size.
  const perRequest = q ? PAGE_SIZE : Math.max(2, Math.ceil(PAGE_SIZE / wanted.length));
  const paging = { page: String(page), pageSize: String(perRequest) };

  const batches = q
    ? [await request('everything', { q, language: 'en', sortBy: 'relevancy', ...paging }, apiKey).then((data) => ({ data, category: wanted[0] }))]
    : await Promise.all(
        wanted.map(async (category) => ({
          category,
          data: await request('top-headlines', { country: 'us', category: NEWS_CATEGORY[category], ...paging }, apiKey),
        })),
      );

  const lists = batches.map(({ data, category }) =>
    data.articles
      .map((article, i) => toNewsItem(article, category, (page - 1) * perRequest + i))
      .filter((item): item is ContentItem => item !== null),
  );
  return {
    items: uniqueById(interleave(...lists)),
    page,
    // The free NewsAPI plan stops at 100 results per query.
    hasMore: batches.some(({ data }) => page * perRequest < Math.min(data.totalResults, 100)),
    origin: 'live',
  };
}
