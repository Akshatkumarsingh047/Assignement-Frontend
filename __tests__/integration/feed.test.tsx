import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Feed } from '@/components/content/Feed';
import { makeStore } from '@/store';
import { receivePost, setOrder } from '@/store/slices/feedSlice';
import { makeItem, makePage, mockContentFetch, renderWithApp, requestedUrls } from '../utils';

const titles = () => screen.getAllByRole('article').map((a) => a.getAttribute('aria-label'));
const one = (type: string) => makeItem({ id: type, type: type as 'news', title: `${type} title` });
const single = () => mockContentFetch((type) => makePage([one(type)]));

describe('Feed', () => {
  it('shows a loading state, then a mixed feed from all three APIs', async () => {
    const fetchMock = single();
    renderWithApp(<Feed />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading content');
    expect(await screen.findByText('news title')).toBeInTheDocument();
    expect(titles()).toEqual(['news title', 'movie title', 'social title']);
    expect(screen.getByRole('button', { name: 'Play now' })).toBeInTheDocument();
    expect(requestedUrls(fetchMock).map((u) => u.pathname)).toEqual(['/api/news', '/api/recommendations', '/api/social']);
    expect(requestedUrls(fetchMock)[0].searchParams.get('categories')).toBe('technology,sports,finance');
  });

  it('shows an empty state', async () => {
    mockContentFetch(() => makePage([]));
    renderWithApp(<Feed />);
    expect(await screen.findByText('Nothing to show yet')).toBeInTheDocument();
  });

  it('shows an error and recovers on retry', async () => {
    mockContentFetch(() => new Response('x', { status: 500 }));
    renderWithApp(<Feed />);
    const retry = await screen.findByRole('button', { name: 'Try again' });
    single();
    await userEvent.click(retry);
    expect(await screen.findByText('news title')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('keeps working when one source fails', async () => {
    mockContentFetch((type) => (type === 'movie' ? new Response('x', { status: 502 }) : makePage([one(type)])));
    renderWithApp(<Feed />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Some sources failed to load: Movies.');
    expect(titles()).toHaveLength(2);
  });

  it('labels fallback and sample data', async () => {
    mockContentFetch((type) =>
      makePage([one(type)], { origin: 'sample', degraded: type === 'news' }),
    );
    renderWithApp(<Feed />);
    expect(await screen.findByText(/Live service unavailable for News/)).toBeInTheDocument();
    expect(screen.getByText('Sample data: Movies, Social')).toBeInTheDocument();
  });

  it('loads the next page only from sources that have more', async () => {
    const fetchMock = mockContentFetch((type, url) => {
      const page = Number(url.searchParams.get('page'));
      return makePage([makeItem({ id: `${type}-${page}`, title: `${type} ${page}` })], {
        hasMore: type === 'news' && page === 1,
      });
    });
    renderWithApp(<Feed />);
    await userEvent.click(await screen.findByRole('button', { name: 'Load more' }));
    expect(await screen.findByText('news 2')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(4);
    expect(screen.getByText('You’re all caught up.')).toBeInTheDocument();
  });

  it('adds and removes favourites', async () => {
    single();
    const { store } = renderWithApp(<Feed />);
    const card = await screen.findByRole('article', { name: 'news title' });
    await userEvent.click(within(card).getByRole('button', { name: 'Add news title to favorites' }));
    expect(store.getState().favorites.items.map((i) => i.id)).toEqual(['news']);
    await userEvent.click(within(card).getByRole('button', { name: 'Remove news title from favorites' }));
    expect(store.getState().favorites.items).toEqual([]);
  });

  it('reorders with the keyboard, announces it and can reset', async () => {
    single();
    const { store } = renderWithApp(<Feed />);
    const handle = await screen.findByRole('button', { name: /^Reorder news title/ });
    act(() => handle.focus());
    await userEvent.keyboard('{ArrowRight}');
    expect(titles()).toEqual(['movie title', 'news title', 'social title']);
    expect(handle).toHaveFocus();
    expect(screen.getByText('news title moved to position 2 of 3')).toBeInTheDocument();
    expect(store.getState().feed.order).toEqual(['movie', 'news', 'social']);
    await userEvent.click(screen.getByRole('button', { name: 'Reset order' }));
    expect(titles()[0]).toBe('news title');
  });

  it('applies a saved order and keeps ids that are not loaded', async () => {
    single();
    const store = makeStore();
    renderWithApp(<Feed />, store);
    act(() => void store.dispatch(setOrder(['social', 'elsewhere'])));
    await screen.findByText('news title');
    expect(titles()[0]).toBe('social title');
    act(() => screen.getByRole('button', { name: /^Reorder news title/ }).focus());
    await userEvent.keyboard('{Home}');
    expect(store.getState().feed.order).toEqual(['news', 'social', 'movie', 'elsewhere']);
  });

  it('reveals real-time posts on request', async () => {
    single();
    const { store } = renderWithApp(<Feed />);
    await screen.findByText('news title');
    act(() => void store.dispatch(receivePost(makeItem({ id: 'live', type: 'social', title: 'Breaking post' }))));
    expect(screen.queryByText('Breaking post')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Show new posts (1)' }));
    expect(titles()[0]).toBe('Breaking post');
  });

  it('opens a detail dialog with only safe external links', async () => {
    mockContentFetch((type) =>
      makePage(type === 'movie' ? [makeItem({ id: 'm', type: 'movie', title: 'Dune', url: 'https://example.com/m' })] : []),
    );
    renderWithApp(<Feed />);
    await userEvent.click(await screen.findByRole('button', { name: 'Play now' }));
    const dialog = screen.getByRole('dialog', { name: 'Dune' });
    expect(within(dialog).getByRole('link', { name: 'Open original' })).toHaveAttribute('rel', 'noopener noreferrer');
    expect(within(dialog).getByRole('link', { name: 'Find trailer' })).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
