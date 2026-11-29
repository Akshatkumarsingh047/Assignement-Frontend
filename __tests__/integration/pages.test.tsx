import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AccountPanel } from '@/components/AccountPanel';
import { Favorites } from '@/components/content/Favorites';
import { Trending } from '@/components/content/Trending';
import { SettingsPanel } from '@/components/SettingsPanel';
import i18n from '@/i18n';
import { toggleFavorite } from '@/store/slices/favoritesSlice';
import { makeItem, mockContentFetch, renderWithApp, requestedUrls } from '../utils';

describe('Settings', () => {
  it('updates preferences', async () => {
    const { store } = renderWithApp(<SettingsPanel />);
    const prefs = () => store.getState().preferences;
    await userEvent.click(screen.getByRole('button', { name: 'Health' }));
    await userEvent.click(screen.getByRole('button', { name: 'Movies' }));
    await userEvent.type(screen.getByRole('textbox', { name: 'New hashtag' }), '#Space{Enter}');
    await userEvent.click(screen.getByRole('button', { name: 'Remove #webdev' }));
    await userEvent.click(screen.getByRole('button', { name: 'Dark' }));
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Language' }), 'es');
    await userEvent.click(screen.getByRole('checkbox'));
    expect(prefs()).toMatchObject({
      categories: ['technology', 'sports', 'finance', 'health'],
      sources: ['news', 'social'],
      hashtags: ['space'],
      theme: 'dark',
      language: 'es',
      liveUpdates: false,
    });
    await userEvent.click(screen.getByRole('button', { name: 'Reset preferences' }));
    expect(prefs().theme).toBe('system');
  });
});

describe('translations', () => {
  afterEach(async () => {
  await act(async () => {
    await i18n.changeLanguage('en');
  });
});

  it('switches language', async () => {
    renderWithApp(<SettingsPanel />);
    await act(() => i18n.changeLanguage('hi'));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('सेटिंग्स');
  });

  it('has the same keys in every language', () => {
    const keys = (node: object, prefix = ''): string[] =>
      Object.entries(node).flatMap(([k, v]) => (typeof v === 'string' ? [prefix + k] : keys(v, `${prefix}${k}.`)));
    const [en, hi, es] = ['en', 'hi', 'es'].map((l) => keys(i18n.getResourceBundle(l, 'translation')).sort());
    expect(hi).toEqual(en);
    expect(es).toEqual(en);
  });
});

describe('Favorites', () => {
  it('shows an empty state', () => {
    renderWithApp(<Favorites />);
    expect(screen.getByText('No favorites yet')).toBeInTheDocument();
  });

  it('filters and reorders saved items', async () => {
    const { store } = renderWithApp(<Favorites />);
    act(() => {
      for (const [id, type] of [['n2', 'news'], ['m', 'movie'], ['n1', 'news']] as const) {
        store.dispatch(toggleFavorite(makeItem({ id, type, title: id })));
      }
    });
    await userEvent.click(screen.getByRole('button', { name: 'News' }));
    expect(screen.getAllByRole('article')).toHaveLength(2);
    act(() => screen.getByRole('button', { name: /^Reorder n1/ }).focus());
    await userEvent.keyboard('{ArrowDown}');
    expect(store.getState().favorites.items.map((i) => i.id)).toEqual(['n2', 'm', 'n1']);
    await userEvent.click(screen.getByRole('button', { name: 'Social' }));
    expect(screen.queryAllByRole('article')).toHaveLength(0);
  });
});

describe('Trending', () => {
  it('ranks the top three per source and filters by category', async () => {
    const fetchMock = mockContentFetch();
    renderWithApp(<Trending />);
    const news = await screen.findByRole('region', { name: 'News' });
    expect(within(news).getAllByRole('article')).toHaveLength(3);
    expect(within(news).getByText('#1')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Science' }));
    await screen.findAllByText('Field Journal');
    expect(requestedUrls(fetchMock).at(-1)!.searchParams.get('categories')).toBe('science');
  });

  it('shows an error state', async () => {
    mockContentFetch(() => new Response('x', { status: 500 }));
    renderWithApp(<Trending />);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });
});

describe('Account', () => {
  const user = { name: 'Asha', email: 'asha@example.com', bio: '', avatarColor: '#4f46e5' };

  function mockAuth(loginStatus = 200) {
    let current: typeof user | null = null;
    global.fetch = jest.fn(async (input: RequestInfo | URL) => {
      const request = input as Request;
      if (request.url.endsWith('login')) {
        if (loginStatus !== 200) return Response.json({}, { status: loginStatus });
        current = user;
      }
      if (request.url.endsWith('logout')) current = null;
      if (request.method === 'PATCH') current = { ...user, ...(await request.json()) };
      return Response.json({ user: current });
    }) as typeof fetch;
  }

  async function signIn() {
    await userEvent.type(await screen.findByLabelText('Email'), user.email);
    await userEvent.type(screen.getByLabelText('Password'), 'password123');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  }

  it('signs in, edits the profile and signs out', async () => {
    mockAuth();
    renderWithApp(<AccountPanel />);
    await signIn();
    const name = await screen.findByLabelText('Name');
    await userEvent.clear(name);
    await userEvent.type(name, 'Asha K');
    await userEvent.click(screen.getByRole('radio', { name: '#0f766e' }));
    await userEvent.click(screen.getByRole('button', { name: 'Save profile' }));
    expect(await screen.findByText('Profile saved.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(await screen.findByLabelText('Password')).toBeInTheDocument();
  });

  it('reports a failed sign-in and offers sign-up', async () => {
    mockAuth(400);
    renderWithApp(<AccountPanel />);
    await signIn();
    expect(await screen.findByRole('alert')).toHaveTextContent('Sign-in failed');
    await userEvent.click(screen.getByRole('button', { name: 'New here? Create an account' }));
    expect(screen.getByLabelText('Name')).toBeRequired();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
