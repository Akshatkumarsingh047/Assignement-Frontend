import { render } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { Provider } from 'react-redux';
import i18n from '@/i18n';
import { samplePage } from '@/lib/server/sampleProvider';
import { parseQuery } from '@/lib/server/params';
import { hydrate, makeStore } from '@/store';
import type { ContentItem, ContentPage, ContentType } from '@/types/content';

export function renderWithApp(ui: React.ReactElement, store = makeStore()) {
  store.dispatch(hydrate(null));
  return {
    store,
    ...render(
      <Provider store={store}>
        <I18nextProvider i18n={i18n}>{ui}</I18nextProvider>
      </Provider>,
    ),
  };
}

export const makeItem = (overrides: Partial<ContentItem> = {}): ContentItem => ({
  id: 'item-1',
  type: 'news',
  category: 'technology',
  title: 'A headline',
  description: 'A short description',
  imageUrl: '/api/cover',
  source: 'Test Wire',
  publishedAt: '2026-11-01T10:00:00.000Z',
  popularity: 50,
  ...overrides,
});

export const makePage = (items: ContentItem[], extra: Partial<ContentPage> = {}): ContentPage => ({
  items,
  page: 1,
  hasMore: false,
  origin: 'live',
  ...extra,
});

const TYPES: Record<string, ContentType> = { news: 'news', recommendations: 'movie', social: 'social' };

type Handler = (type: ContentType, url: URL) => ContentPage | Response;

/** Replaces fetch. By default it answers like the real API routes using sample data. */
export function mockContentFetch(handler: Handler = (type, url) => samplePage(type, parseQuery(url.href))) {
  const mock = jest.fn(async (input: RequestInfo | URL) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    const result = handler(TYPES[url.pathname.split('/').pop()!], url);
    return result instanceof Response ? result : Response.json(result);
  });
  global.fetch = mock as typeof fetch;
  return mock;
}

export const requestedUrls = (mock: jest.Mock) =>
  mock.mock.calls.map(([input]) => new URL((input as Request).url));
