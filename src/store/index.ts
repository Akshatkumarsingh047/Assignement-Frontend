import { combineReducers, configureStore, createAction, type Reducer, type UnknownAction } from '@reduxjs/toolkit';
import { authApi } from './authApi';
import { contentApi } from './contentApi';
import { loadState, saveState, type PersistedState } from './persistence';
import favorites from './slices/favoritesSlice';
import feed from './slices/feedSlice';
import preferences from './slices/preferencesSlice';
import search from './slices/searchSlice';
import ui from './slices/uiSlice';

/** Replaces persisted parts of the store once the browser storage has been read. */
export const hydrate = createAction<PersistedState | null>('app/hydrate');

const combined = combineReducers({
  preferences,
  favorites,
  feed,
  search,
  ui,
  [contentApi.reducerPath]: contentApi.reducer,
  [authApi.reducerPath]: authApi.reducer,
});

export type RootState = ReturnType<typeof combined>;

const rootReducer: Reducer<RootState, UnknownAction, Partial<RootState>> = (state, action) => {
  const next = combined(state, action);
  if (!hydrate.match(action)) return next;
  const saved = action.payload;
  return {
    ...next,
    ui: { hydrated: true },
    ...(saved && {
      preferences: saved.preferences,
      favorites: { items: saved.favorites },
      feed: { ...next.feed, order: saved.order },
    }),
  };
};

export function makeStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefault) => getDefault().concat(contentApi.middleware, authApi.middleware),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];

/** Loads saved state, then writes changes back. Returns an unsubscribe function. */
export function connectPersistence(store: AppStore): () => void {
  store.dispatch(hydrate(loadState()));
  let previous: unknown[] = [];
  const persist = () => {
    const { preferences: prefs, favorites: favs, feed: f } = store.getState();
    const current = [prefs, favs.items, f.order];
    // Skip writes when nothing persisted has changed (API cache updates are frequent).
    if (current.every((value, i) => value === previous[i])) return;
    previous = current;
    saveState({ preferences: prefs, favorites: favs.items, order: f.order });
  };
  persist();
  return store.subscribe(persist);
}
