'use client';

import { usePathname } from 'next/navigation';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppSelector } from '@/store/hooks';
import { Spinner } from '@/components/common/States';
import { SearchResults } from '@/components/content/SearchResults';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const searching = useAppSelector((s) => s.search.input.trim().length > 0);
  const hydrated = useAppSelector((s) => s.ui.hydrated);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only z-[60] rounded-lg bg-accent px-4 py-2 text-on-accent focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
        {t('app.skip')}
      </a>
      <Sidebar open={menuOpen} onClose={closeMenu} />
      <div className="md:pl-64">
        <Header onMenu={() => setMenuOpen(true)} />
        <main id="main" tabIndex={-1} className="mx-auto max-w-7xl p-4 sm:p-6">
          {/* Waiting for saved preferences avoids a wasted request with the defaults. */}
          {!hydrated ? (
            <Spinner />
          ) : (
            <div key={searching ? 'search' : pathname} className="fade-in">
              {searching ? <SearchResults /> : children}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
