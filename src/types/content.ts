export const CATEGORIES = [
  'technology',
  'sports',
  'finance',
  'entertainment',
  'health',
  'science',
] as const;
export type Category = (typeof CATEGORIES)[number];

export const CONTENT_TYPES = ['news', 'movie', 'social'] as const;
export type ContentType = (typeof CONTENT_TYPES)[number];

/** The single shape every provider is normalised into, so the UI never sees raw API payloads. */
export interface ContentItem {
  /** Globally unique and stable, prefixed by provider (used for favourites and ordering). */
  id: string;
  type: ContentType;
  category: Category;
  title: string;
  description: string;
  imageUrl: string;
  /** Link to the original, when one exists. Always http(s). */
  url?: string;
  /** Publisher, studio or social handle. */
  source: string;
  publishedAt: string;
  /** 0-100, used to rank the Trending section. */
  popularity: number;
  hashtags?: string[];
}

export type DataOrigin = 'live' | 'sample';

export interface ContentPage {
  items: ContentItem[];
  page: number;
  hasMore: boolean;
  origin: DataOrigin;
  /** Set when a live provider failed and sample data was served instead. */
  degraded?: boolean;
}

export interface SessionUser {
  name: string;
  email: string;
  bio: string;
  avatarColor: string;
}

export const AVATAR_COLORS = ['#4f46e5', '#0f766e', '#be123c', '#b45309', '#7e22ce'];
