import { safeUrl } from '@/lib/content';
import { CATEGORIES, CONTENT_TYPES, type ContentItem } from '@/types/content';
import { LANGUAGES, initialPreferences, type PreferencesState } from './slices/preferencesSlice';

export const STORAGE_KEY = 'content-dashboard:v1';

export interface PersistedState {
  preferences: PreferencesState;
  favorites: ContentItem[];
  order: string[];
}

const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];

const subset = <T extends string>(value: unknown, allowed: readonly T[], fallback: T[]): T[] => {
  const picked = allowed.filter((a) => strings(value).includes(a));
  return picked.length ? picked : fallback;
};

const oneOf = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T =>
  allowed.includes(value as T) ? (value as T) : fallback;

function isContentItem(value: unknown): value is ContentItem {
  const item = value as Partial<ContentItem> | null;
  return (
    !!item &&
    typeof item.id === 'string' &&
    typeof item.title === 'string' &&
    typeof item.description === 'string' &&
    typeof item.imageUrl === 'string' &&
    typeof item.source === 'string' &&
    CONTENT_TYPES.includes(item.type!) &&
    CATEGORIES.includes(item.category!) &&
    (item.url === undefined || safeUrl(item.url) !== undefined)
  );
}

/** localStorage is user-editable and may be stale, so every field is validated on the way in. */
export function parseState(raw: string | null): PersistedState | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') return null;
    const p = data.preferences ?? {};
    const d = initialPreferences;
    return {
      preferences: {
        categories: subset(p.categories, CATEGORIES, d.categories),
        sources: subset(p.sources, CONTENT_TYPES, d.sources),
        hashtags: Array.isArray(p.hashtags) ? strings(p.hashtags).slice(0, 10) : d.hashtags,
        theme: oneOf(p.theme, ['light', 'dark', 'system'] as const, d.theme),
        language: oneOf(p.language, LANGUAGES, d.language),
        liveUpdates: typeof p.liveUpdates === 'boolean' ? p.liveUpdates : d.liveUpdates,
      },
      favorites: Array.isArray(data.favorites) ? data.favorites.filter(isContentItem) : [],
      order: strings(data.order),
    };
  } catch {
    return null;
  }
}

/** Storage access can throw (private mode, quota); persistence is then silently skipped. */
export function loadState(): PersistedState | null {
  try {
    return parseState(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveState(state: PersistedState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Not fatal: the app keeps working without persistence.
  }
}
