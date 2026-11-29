import type { Category, ContentItem, ContentPage } from '@/types/content';
import type { ContentQuery } from './params';
import dns from "node:dns";

dns.setDefaultResultOrder("ipv4first");

/** Maps dashboard interests onto TMDB movie genre ids. */
const GENRES: Record<Category, number[]> = {
  technology: [878], // Science Fiction
  sports: [28], // Action
  finance: [80, 53], // Crime, Thriller
  entertainment: [10402, 35], // Music, Comedy
  health: [18], // Drama
  science: [99, 12], // Documentary, Adventure
};

export interface TmdbMovie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string;
  popularity: number;
  vote_average: number;
  genre_ids: number[];
}

export function toMovieItem(movie: TmdbMovie, preferred: Category[]): ContentItem {
  const categories = [...preferred, ...(Object.keys(GENRES) as Category[])];
  const category =
    categories.find((c) => GENRES[c].some((g) => movie.genre_ids.includes(g))) ?? 'entertainment';
  const path = movie.backdrop_path ?? movie.poster_path;
  const released = movie.release_date ? new Date(movie.release_date) : null;
  return {
    id: `tmdb-${movie.id}`,
    type: 'movie',
    category,
    title: movie.title,
    description: movie.overview,
    imageUrl: path ? `https://image.tmdb.org/t/p/w780${path}` : `/api/cover?category=${category}&type=movie&seed=${movie.id}`,
    url: `https://www.themoviedb.org/movie/${movie.id}`,
    source: `TMDB ★ ${movie.vote_average.toFixed(1)}`,
    publishedAt: (released && !Number.isNaN(released.getTime()) ? released : new Date(0)).toISOString(),
    popularity: Math.min(100, Math.round(movie.vote_average * 10)),
  };
}

export async function liveMovies(query: ContentQuery, apiKey: string): Promise<ContentPage> {
  const { q, page, trending, categories, boost } = query;
  // Favourite-derived interests lead, so recommendations reflect the user's history.
  const preferred = [...new Set([...boost, ...categories])];
  let path = 'discover/movie';
  const params = new URLSearchParams({ page: String(page), include_adult: 'false' });
  if (q) {
    path = 'search/movie';
    params.set('query', q);
  } else if (trending) {
    path = 'trending/movie/week';
  } else {
    params.set('sort_by', 'popularity.desc');
    const genres = [...new Set(preferred.flatMap((c) => GENRES[c]))];
    if (genres.length) params.set('with_genres', genres.join('|'));
  }

  // v4 read tokens are JWTs and go in a header; v3 keys must be a query parameter.
  const isToken = apiKey.includes('.');
  if (!isToken) params.set('api_key', apiKey);
  const response = await fetch(`https://api.themoviedb.org/3/${path}?${params}`, {
    headers: isToken ? { Authorization: `Bearer ${apiKey}` } : {},
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`TMDB responded ${response.status}`);
  const data = (await response.json()) as { results: TmdbMovie[]; total_pages: number };
  return {
    items: data.results.map((movie) => toMovieItem(movie, preferred)),
    page,
    hasMore: page < Math.min(data.total_pages, 50),
    origin: 'live',
  };
}
