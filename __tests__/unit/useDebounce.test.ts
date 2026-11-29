import { act, renderHook } from '@testing-library/react';
import { useDebounce } from '@/hooks/useDebounce';

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

it('emits only the last value after the delay', () => {
  const { result, rerender } = renderHook(({ value }) => useDebounce(value, 300, ''), {
    initialProps: { value: 'a' },
  });
  expect(result.current).toBe('');
  act(() => jest.advanceTimersByTime(200));
  rerender({ value: 'ab' });
  act(() => jest.advanceTimersByTime(299));
  expect(result.current).toBe('');
  act(() => jest.advanceTimersByTime(1));
  expect(result.current).toBe('ab');
});
