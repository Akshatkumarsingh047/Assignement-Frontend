import { useEffect, useState } from 'react';

/** Returns `value` only after it has stopped changing for `delay` milliseconds. */
export function useDebounce<T>(value: T, delay: number, initial: T = value): T {
  const [debounced, setDebounced] = useState(initial);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}
