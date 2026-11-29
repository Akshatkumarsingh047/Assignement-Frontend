import { useEffect, useSyncExternalStore } from 'react';
import { useAppSelector } from '@/store/hooks';

const QUERY = '(prefers-color-scheme: dark)';

function subscribe(onChange: () => void) {
  const media = window.matchMedia?.(QUERY);
  media?.addEventListener('change', onChange);
  return () => media?.removeEventListener('change', onChange);
}

/** Resolves the theme preference and mirrors it onto <html class="dark">. */
export function useTheme(): boolean {
  const theme = useAppSelector((s) => s.preferences.theme);
  const hydrated = useAppSelector((s) => s.ui.hydrated);
  const systemDark = useSyncExternalStore(subscribe, () => !!window.matchMedia?.(QUERY).matches, () => false);
  const dark = theme === 'dark' || (theme === 'system' && systemDark);
  useEffect(() => {
    // Before hydration the inline script in <head> owns the class.
    if (hydrated) document.documentElement.classList.toggle('dark', dark);
  }, [dark, hydrated]);
  return dark;
}
