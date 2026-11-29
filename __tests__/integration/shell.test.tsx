import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Providers } from '@/components/Providers';
import { mockContentFetch } from '../utils';

jest.mock('next/navigation', () => ({ usePathname: () => '/' }));

class FakeEventSource {
  static instances: FakeEventSource[] = [];
  listeners: Record<string, (e: { data: string }) => void> = {};
  close = jest.fn();
  constructor(public url: string) {
    FakeEventSource.instances.push(this);
  }
  addEventListener(name: string, fn: (e: { data: string }) => void) {
    this.listeners[name] = fn;
  }
}

beforeEach(() => {
  localStorage.clear();
  global.EventSource = FakeEventSource as unknown as typeof EventSource;
  mockContentFetch(() => new Response(JSON.stringify({ user: null })));
});

it('wires up theme, menu, search and the live stream', async () => {
  const view = render(
    <Providers>
      <DashboardShell>
        <p>page body</p>
      </DashboardShell>
    </Providers>,
  );
  expect(await screen.findByText('page body')).toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: 'Switch to dark mode' }));
  expect(document.documentElement).toHaveClass('dark');
  await userEvent.click(screen.getByRole('button', { name: 'Switch to light mode' }));
  expect(document.documentElement).not.toHaveClass('dark');

  await userEvent.click(screen.getByRole('button', { name: 'Open menu' }));
  await userEvent.keyboard('{Escape}');

  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Language' }), 'es');
  expect(document.documentElement.lang).toBe('es');
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Idioma' }), 'en');

  await userEvent.type(screen.getByRole('searchbox'), 'x');
  expect(screen.queryByText('page body')).not.toBeInTheDocument();
  await userEvent.keyboard('{Escape}');
  expect(screen.getByText('page body')).toBeInTheDocument();

  const stream = FakeEventSource.instances.at(-1)!;
  expect(stream.url).toContain('/api/stream?categories=technology');
  act(() => stream.listeners.post({ data: 'not json' }));
  view.unmount();
  expect(stream.close).toHaveBeenCalled();
});
