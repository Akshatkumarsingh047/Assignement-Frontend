/** @jest-environment node */
import { parseQuery, PAGE_SIZE } from '@/lib/server/params';
import { liveNews, toNewsItem, type NewsArticle } from '@/lib/server/newsApi';
import { samplePage } from '@/lib/server/sampleProvider';
import { liveMovies, toMovieItem, type TmdbMovie } from '@/lib/server/tmdb';
import { withFallback } from '@/lib/server/withFallback';

const query = (search = '') => parseQuery(`http://localhost/api?${search}`);
const article: NewsArticle = {
  title: 'Real story',
  description: null,
  url: 'https://example.com/story',
  urlToImage: 'http://insecure.example.com/a.jpg',
  publishedAt: '2026-11-01T00:00:00Z',
  source: { name: null },
};
const movie: TmdbMovie = {
  id: 7,
  title: 'Film',
  overview: 'Plot',
  poster_path: null,
  backdrop_path: '/b.jpg',
  release_date: '',
  popularity: 10,
  vote_average: 7.44,
  genre_ids: [878],
};
const originalFetch = global.fetch;
afterEach(() => {
  global.fetch = originalFetch;
  jest.restoreAllMocks();
});

describe('parseQuery', () => {
  it('filters unknown values and clamps the page', () => {
    expect(query('categories=sports,evil,sports&page=-4&hashtags=%23A!,,&trending=1')).toMatchObject({
      categories: ['sports'],
      page: 1,
      hashtags: ['a'],
      trending: true,
    });
    expect(query('page=abc').page).toBe(1);
    expect(query('page=9999').page).toBe(50);
    expect(query(`q=${'a'.repeat(300)}`).q).toHaveLength(100);
  });
});

describe('sample provider', () => {
  it('paginates without overlap until exhausted', () => {
    const first = samplePage('news', query('categories=technology,sports'));
    const second = samplePage('news', query('categories=technology,sports&page=2'));
    expect(first.items).toHaveLength(PAGE_SIZE);
    expect(first.hasMore).toBe(true);
    expect(second.hasMore).toBe(false);
    expect(new Set([...first.items, ...second.items].map((i) => i.id)).size).toBe(12);
  });

  it('includes followed hashtags and ranks them first', () => {
    const page = samplePage('social', query('categories=finance&hashtags=astronomy'));
    expect(page.items[0].hashtags).toContain('astronomy');
  });

  it('boosts recommendations from favourites', () => {
    const page = samplePage('movie', query('categories=technology,science&boost=science'));
    expect(page.items[0].category).toBe('science');
  });

  it('sorts trending by popularity and searches across categories', () => {
    const scores = samplePage('news', query('trending=1')).items.map((i) => i.popularity);
    expect(scores).toEqual([...scores].sort((a, b) => b - a));
    expect(samplePage('movie', query('categories=sports&q=compiler')).items[0].title).toBe('The Last Compiler');
    expect(samplePage('movie', query('q=zzzz')).items).toEqual([]);
  });
});

describe('NewsAPI', () => {
  it('normalises articles and rejects removed or unsafe ones', () => {
    expect(toNewsItem(article, 'science', 0)).toMatchObject({ source: 'NewsAPI', description: '', category: 'science' });
    expect(toNewsItem(article, 'science', 0)!.imageUrl).toMatch(/^\/api\/cover/);
    expect(toNewsItem({ ...article, title: '[Removed]' }, 'science', 0)).toBeNull();
    expect(toNewsItem({ ...article, url: 'javascript:x' }, 'science', 0)).toBeNull();
  });

  it('maps finance to business, sends the key as a header and de-duplicates', async () => {
    const fetchMock = jest.fn(async (url: URL, init: RequestInit) => {
      void url;
      void init;
      return Response.json({ articles: [article], totalResults: 40 });
    });
    global.fetch = fetchMock as unknown as typeof fetch;
    const page = await liveNews(query('categories=finance,sports'), 'secret');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url.searchParams.get('category')).toBe('business');
    expect(url.href).not.toContain('secret');
    expect(init.headers).toEqual({ 'X-Api-Key': 'secret' });
    expect(page).toMatchObject({ origin: 'live', hasMore: true });
    expect(page.items).toHaveLength(1);
  });

  it('uses the search endpoint for queries', async () => {
    const fetchMock = jest.fn(async (url: URL) => {
      expect(url.pathname).toBe('/v2/everything');
      return Response.json({ articles: [], totalResults: 0 });
    });
    global.fetch = fetchMock as unknown as typeof fetch;
    expect((await liveNews(query('q=solar'), 'k')).hasMore).toBe(false);
  });
});

describe('TMDB', () => {
  it('normalises a movie', () => {
    expect(toMovieItem(movie, [])).toMatchObject({ id: 'tmdb-7', category: 'technology', popularity: 74 });
    expect(toMovieItem({ ...movie, genre_ids: [], backdrop_path: null }, []).imageUrl).toMatch(/cover/);
  });

  it.each([
    ['', 'discover/movie'],
    ['q=dune', 'search/movie'],
    ['trending=1', 'trending/movie/week'],
  ])('chooses the endpoint for "%s"', async (search, path) => {
    const fetchMock = jest.fn(async (url: string) => {
      void url;
      return Response.json({ results: [movie], total_pages: 3 });
    });
    global.fetch = fetchMock as unknown as typeof fetch;
    const page = await liveMovies(query(`${search}&categories=science`), 'v3key');
    expect(fetchMock.mock.calls[0][0]).toContain(`/3/${path}?`);
    expect(fetchMock.mock.calls[0][0]).toContain('api_key=v3key');
    expect(page.hasMore).toBe(true);
  });

  it('sends v4 tokens in a header', async () => {
    const fetchMock = jest.fn(async (url: string, init: RequestInit) => {
      expect(url).not.toContain('api_key');
      expect(init.headers).toEqual({ Authorization: 'Bearer a.b.c' });
      return Response.json({ results: [], total_pages: 0 });
    });
    global.fetch = fetchMock as unknown as typeof fetch;
    await liveMovies(query(), 'a.b.c');
    expect(fetchMock).toHaveBeenCalled();
  });
});

describe('fallback', () => {
  it('uses sample data without a key', async () => {
    const live = jest.fn();
    expect((await withFallback('news', query(), undefined, live)).origin).toBe('sample');
    expect(live).not.toHaveBeenCalled();
  });

  it('flags degraded results when the provider fails', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    global.fetch = jest.fn(async () => new Response('no', { status: 429 })) as typeof fetch;
    expect(await withFallback('news', query(), 'k', liveNews)).toMatchObject({ origin: 'sample', degraded: true });
    expect(await withFallback('movie', query(), 'k', liveMovies)).toMatchObject({ degraded: true });
  });
});
