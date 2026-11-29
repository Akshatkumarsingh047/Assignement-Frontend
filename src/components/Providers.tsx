'use client';

import { MotionConfig } from 'framer-motion';
import { useEffect, useState } from 'react';
import { I18nextProvider } from 'react-i18next';
import { Provider } from 'react-redux';
import i18n from '@/i18n';
import { connectPersistence, makeStore } from '@/store';
import { useAppSelector } from '@/store/hooks';
import { useLiveUpdates } from '@/hooks/useLiveUpdates';
import { useTheme } from '@/hooks/useTheme';

/** Runs app-wide side effects that depend on the store. */
function Effects() {
  const language = useAppSelector((s) => s.preferences.language);
  useTheme();
  useLiveUpdates();
  useEffect(() => {
    void i18n.changeLanguage(language);
    document.documentElement.lang = language;
  }, [language]);
  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [store] = useState(makeStore);
  // Storage is read after mount so server and client render the same first frame.
  useEffect(() => connectPersistence(store), [store]);
  return (
    <Provider store={store}>
      <I18nextProvider i18n={i18n}>
        <MotionConfig reducedMotion="user">
          <Effects />
          {children}
        </MotionConfig>
      </I18nextProvider>
    </Provider>
  );
}
