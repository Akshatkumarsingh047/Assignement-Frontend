import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { normalizeHashtag } from '@/lib/content';
import { CATEGORIES, CONTENT_TYPES, type Category, type ContentType } from '@/types/content';

export const LANGUAGES = ['en', 'hi', 'es'] as const;
export type Language = (typeof LANGUAGES)[number];
export type Theme = 'light' | 'dark' | 'system';

export interface PreferencesState {
  categories: Category[];
  sources: ContentType[];
  hashtags: string[];
  theme: Theme;
  language: Language;
  liveUpdates: boolean;
}

export const initialPreferences: PreferencesState = {
  categories: ['technology', 'sports', 'finance'],
  sources: [...CONTENT_TYPES],
  hashtags: ['webdev'],
  theme: 'system',
  language: 'en',
  liveUpdates: true,
};

/** Toggles membership while keeping the canonical order and at least one selection. */
function toggle<T>(selected: T[], value: T, all: readonly T[]): T[] {
  const next = all.filter((v) => (v === value ? !selected.includes(v) : selected.includes(v)));
  return next.length ? next : selected;
}

const preferencesSlice = createSlice({
  name: 'preferences',
  initialState: initialPreferences,
  reducers: {
    toggleCategory(state, action: PayloadAction<Category>) {
      state.categories = toggle(state.categories, action.payload, CATEGORIES);
    },
    toggleSource(state, action: PayloadAction<ContentType>) {
      state.sources = toggle(state.sources, action.payload, CONTENT_TYPES);
    },
    addHashtag(state, action: PayloadAction<string>) {
      const tag = normalizeHashtag(action.payload);
      if (tag && !state.hashtags.includes(tag) && state.hashtags.length < 10) state.hashtags.push(tag);
    },
    removeHashtag(state, action: PayloadAction<string>) {
      state.hashtags = state.hashtags.filter((tag) => tag !== action.payload);
    },
    setTheme(state, action: PayloadAction<Theme>) {
      state.theme = action.payload;
    },
    setLanguage(state, action: PayloadAction<Language>) {
      state.language = action.payload;
    },
    setLiveUpdates(state, action: PayloadAction<boolean>) {
      state.liveUpdates = action.payload;
    },
    resetPreferences: () => initialPreferences,
  },
});

export const {
  toggleCategory,
  toggleSource,
  addHashtag,
  removeHashtag,
  setTheme,
  setLanguage,
  setLiveUpdates,
  resetPreferences,
} = preferencesSlice.actions;
export default preferencesSlice.reducer;
