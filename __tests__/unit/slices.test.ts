import { makeStore, hydrate } from '@/store';
import { toggleFavorite } from '@/store/slices/favoritesSlice';
import { MAX_LIVE, clearLive, receivePost, resetOrder, revealPosts, setOrder } from '@/store/slices/feedSlice';
import {
  addHashtag,
  initialPreferences,
  removeHashtag,
  resetPreferences,
  toggleCategory,
  toggleSource,
} from '@/store/slices/preferencesSlice';
import { setSearchInput } from '@/store/slices/searchSlice';
import { makeItem } from '../utils';

describe('preferences', () => {
  it('toggles categories in canonical order', () => {
    const store = makeStore();
    store.dispatch(toggleCategory('health'));
    store.dispatch(toggleCategory('technology'));
    expect(store.getState().preferences.categories).toEqual(['sports', 'finance', 'health']);
  });

  it('never removes the last category or source', () => {
    const store = makeStore();
    (['technology', 'sports', 'finance'] as const).forEach((c) => store.dispatch(toggleCategory(c)));
    (['news', 'movie', 'social'] as const).forEach((s) => store.dispatch(toggleSource(s)));
    expect(store.getState().preferences.categories).toEqual(['finance']);
    expect(store.getState().preferences.sources).toEqual(['social']);
  });

  it('adds clean unique hashtags up to a limit, then removes and resets', () => {
    const store = makeStore();
    ['#AI', 'ai', '  ', ...Array.from({ length: 15 }, (_, i) => `t${i}`)].forEach((t) => store.dispatch(addHashtag(t)));
    expect(store.getState().preferences.hashtags).toHaveLength(10);
    store.dispatch(removeHashtag('ai'));
    expect(store.getState().preferences.hashtags).not.toContain('ai');
    store.dispatch(resetPreferences());
    expect(store.getState().preferences).toEqual(initialPreferences);
  });
});

describe('favorites and search', () => {
  it('adds newest first and removes on second toggle', () => {
    const store = makeStore();
    store.dispatch(toggleFavorite(makeItem({ id: 'a' })));
    store.dispatch(toggleFavorite(makeItem({ id: 'b' })));
    store.dispatch(toggleFavorite(makeItem({ id: 'a' })));
    expect(store.getState().favorites.items.map((i) => i.id)).toEqual(['b']);
  });

  it('bounds the search input', () => {
    const store = makeStore();
    store.dispatch(setSearchInput('x'.repeat(500)));
    expect(store.getState().search.input).toHaveLength(100);
  });
});

describe('feed', () => {
  it('buffers live posts without duplicates and caps the buffer', () => {
    const store = makeStore();
    for (let i = 0; i < MAX_LIVE + 5; i += 1) store.dispatch(receivePost(makeItem({ id: `p${i}` })));
    store.dispatch(receivePost(makeItem({ id: `p${MAX_LIVE}` })));
    expect(store.getState().feed.pending).toHaveLength(MAX_LIVE);
  });

  it('reveals new posts at the top of a custom order', () => {
    const store = makeStore();
    store.dispatch(setOrder(['x', 'y']));
    store.dispatch(receivePost(makeItem({ id: 'new' })));
    store.dispatch(revealPosts());
    expect(store.getState().feed).toMatchObject({ order: ['new', 'x', 'y'], pending: [] });
    store.dispatch(resetOrder());
    store.dispatch(clearLive());
    expect(store.getState().feed).toEqual({ order: [], pending: [], live: [] });
  });

  it('hydrates saved state', () => {
    const store = makeStore();
    store.dispatch(
      hydrate({ preferences: { ...initialPreferences, theme: 'dark' }, favorites: [makeItem()], order: ['z'] }),
    );
    expect(store.getState()).toMatchObject({
      ui: { hydrated: true },
      preferences: { theme: 'dark' },
      feed: { order: ['z'] },
    });
    expect(store.getState().favorites.items).toHaveLength(1);
  });
});
