import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ContentItem } from '@/types/content';

export const MAX_ORDER = 500;
export const MAX_LIVE = 30;

export interface FeedState {
  /** Ids in the order the user arranged them; empty means the default order. */
  order: string[];
  /** Real-time posts waiting for the user to reveal them. */
  pending: ContentItem[];
  /** Real-time posts already added to the top of the feed. */
  live: ContentItem[];
}

export const initialFeed: FeedState = { order: [], pending: [], live: [] };

const feedSlice = createSlice({
  name: 'feed',
  initialState: initialFeed,
  reducers: {
    setOrder(state, action: PayloadAction<string[]>) {
      state.order = action.payload.slice(0, MAX_ORDER);
    },
    resetOrder(state) {
      state.order = [];
    },
    receivePost(state, action: PayloadAction<ContentItem>) {
      if ([...state.pending, ...state.live].some((p) => p.id === action.payload.id)) return;
      state.pending = [action.payload, ...state.pending].slice(0, MAX_LIVE);
    },
    revealPosts(state) {
      if (state.order.length) {
        state.order = [...state.pending.map((p) => p.id), ...state.order].slice(0, MAX_ORDER);
      }
      state.live = [...state.pending, ...state.live].slice(0, MAX_LIVE);
      state.pending = [];
    },
    clearLive(state) {
      state.pending = [];
      state.live = [];
    },
  },
});

export const { setOrder, resetOrder, receivePost, revealPosts, clearLive } = feedSlice.actions;
export default feedSlice.reducer;
