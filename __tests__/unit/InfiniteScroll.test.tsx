import { act, screen } from '@testing-library/react';
import { InfiniteScroll } from '@/components/common/InfiniteScroll';
import { renderWithApp } from '../utils';

let intersect: (visible: boolean) => void;
const disconnect = jest.fn();

beforeEach(() => {
  global.IntersectionObserver = jest.fn((callback: IntersectionObserverCallback) => {
    intersect = (isIntersecting) =>
      callback([{ isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver);
    return { observe: jest.fn(), disconnect };
  }) as unknown as typeof IntersectionObserver;
});

const setup = (props: Partial<React.ComponentProps<typeof InfiniteScroll>> = {}) => {
  const onLoadMore = jest.fn();
  renderWithApp(<InfiniteScroll hasMore loading={false} failed={false} onLoadMore={onLoadMore} {...props} />);
  return onLoadMore;
};

it('loads when the sentinel becomes visible', () => {
  const onLoadMore = setup();
  act(() => intersect(false));
  expect(onLoadMore).not.toHaveBeenCalled();
  act(() => intersect(true));
  expect(onLoadMore).toHaveBeenCalledTimes(1);
});

it.each([{ loading: true }, { failed: true }, { hasMore: false }])('does not auto-load when %p', (props) => {
  setup(props);
  expect(global.IntersectionObserver).not.toHaveBeenCalled();
});

it('offers a retry after a failure', () => {
  setup({ failed: true });
  expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
});
