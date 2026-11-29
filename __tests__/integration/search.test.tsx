import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchResults } from '@/components/content/SearchResults';
import { SearchBar } from '@/components/layout/Header';
import { useAppSelector } from '@/store/hooks';
import { mockContentFetch, renderWithApp, requestedUrls } from '../utils';

function Harness() {
  const active = useAppSelector((s) => s.search.input.length > 0);
  return (
    <>
      <SearchBar />
      {active && <SearchResults />}
    </>
  );
}

describe('search', () => {
  it('debounces typing into one request per source', async () => {
    const fetchMock = mockContentFetch();
    renderWithApp(<Harness />);
    await userEvent.type(screen.getByRole('searchbox'), 'compiler', { delay: 20 });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(await screen.findByText('The Last Compiler')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(new Set(requestedUrls(fetchMock).map((u) => u.searchParams.get('q')))).toEqual(new Set(['compiler']));
  });

  it('filters by content type', async () => {
    const fetchMock = mockContentFetch();
    renderWithApp(<Harness />);
    await userEvent.type(screen.getByRole('searchbox'), 'compiler');
    await screen.findByText('The Last Compiler');
    await userEvent.click(screen.getByRole('button', { name: 'News' }));
    expect(await screen.findByText('No results found')).toBeInTheDocument();
    expect(requestedUrls(fetchMock).at(-1)!.pathname).toBe('/api/news');
  });

  it('shows empty results and can be cleared', async () => {
    mockContentFetch();
    renderWithApp(<Harness />);
    await userEvent.type(screen.getByRole('searchbox'), 'qwertyzzz');
    expect(await screen.findByText('No results found')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(screen.queryByText('No results found')).not.toBeInTheDocument();
  });

  it('shows an error when every source fails', async () => {
    mockContentFetch(() => new Response('x', { status: 500 }));
    renderWithApp(<Harness />);
    await userEvent.type(screen.getByRole('searchbox'), 'anything');
    expect(await screen.findByRole('alert')).toHaveTextContent('We couldn’t load content');
  });
});
