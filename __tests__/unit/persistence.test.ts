import { connectPersistence, makeStore } from '@/store';
import { STORAGE_KEY, loadState, parseState, saveState } from '@/store/persistence';
import { initialPreferences, setTheme } from '@/store/slices/preferencesSlice';
import { setSearchInput } from '@/store/slices/searchSlice';
import { makeItem } from '../utils';

beforeEach(() => localStorage.clear());
afterEach(() => jest.restoreAllMocks());

describe('persistence', () => {
  it.each([null, '', 'not json', '42', 'null'])('returns null for %p', (raw) => {
    expect(parseState(raw)).toBeNull();
  });

  it('replaces invalid fields with defaults and drops unsafe favourites', () => {
    const state = parseState(
      JSON.stringify({
        preferences: { categories: ['bogus'], theme: 'neon', language: 'xx', liveUpdates: 'yes' },
        favorites: [makeItem(), makeItem({ id: 'bad', url: 'javascript:alert(1)' }), { id: 1 }, null],
        order: ['a', 5],
      }),
    )!;
    expect(state.preferences).toEqual(initialPreferences);
    expect(state.favorites.map((f) => f.id)).toEqual(['item-1']);
    expect(state.order).toEqual(['a']);
  });

  it('keeps an intentionally empty hashtag list', () => {
    expect(parseState(JSON.stringify({ preferences: { hashtags: [] } }))!.preferences.hashtags).toEqual([]);
  });

  it('survives storage that throws', () => {
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    expect(loadState()).toBeNull();
    expect(() => saveState({ preferences: initialPreferences, favorites: [], order: [] })).not.toThrow();
  });

  it('restores across stores and only writes when persisted data changes', () => {
    const first = makeStore();
    const stop = connectPersistence(first);
    const write = jest.spyOn(Storage.prototype, 'setItem');
    first.dispatch(setSearchInput('ignored'));
    expect(write).not.toHaveBeenCalled();
    first.dispatch(setTheme('dark'));
    expect(write).toHaveBeenCalledTimes(1);
    stop();

    const second = makeStore();
    connectPersistence(second)();
    expect(second.getState().preferences.theme).toBe('dark');
    expect(localStorage.getItem(STORAGE_KEY)).toContain('"dark"');
  });
});
