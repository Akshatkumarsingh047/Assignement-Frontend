'use client';

import { Menu, Moon, Search, Settings, Sun, UserRound, X } from 'lucide-react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/hooks/useTheme';
import { useGetSessionQuery } from '@/store/authApi';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { LANGUAGES, setLanguage, setTheme, type Language } from '@/store/slices/preferencesSlice';
import { setSearchInput } from '@/store/slices/searchSlice';

export const LANGUAGE_NAMES: Record<Language, string> = { en: 'English', hi: 'हिन्दी', es: 'Español' };

export function SearchBar() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const input = useAppSelector((s) => s.search.input);
  return (
    <form role="search" className="relative min-w-0 flex-1 sm:max-w-xl" onSubmit={(e) => e.preventDefault()}>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
      <input
        type="search"
        className="field rounded-full bg-surface-2 px-9 [&::-webkit-search-cancel-button]:hidden"
        placeholder={t('header.search')}
        aria-label={t('header.search')}
        value={input}
        onChange={(e) => dispatch(setSearchInput(e.target.value))}
        onKeyDown={(e) => e.key === 'Escape' && dispatch(setSearchInput(''))}
      />
      {input && (
        <button
          type="button"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1"
          aria-label={t('header.clear')}
          onClick={() => dispatch(setSearchInput(''))}
        >
          <X className="size-4" aria-hidden />
        </button>
      )}
    </form>
  );
}

export function Header({ onMenu }: { onMenu: () => void }) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const dark = useTheme();
  const language = useAppSelector((s) => s.preferences.language);
  const user = useGetSessionQuery().data?.user;
  const clear = () => dispatch(setSearchInput(''));

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-1 border-b border-border bg-surface/95 px-3 backdrop-blur sm:gap-2 sm:px-6">
      <button type="button" className="icon-btn md:hidden" aria-label={t('nav.open')} onClick={onMenu}>
        <Menu className="size-5" aria-hidden />
      </button>
      <SearchBar />
      <div className="ml-auto flex items-center gap-1">
        <select
          className="field hidden w-auto sm:block"
          aria-label={t('header.language')}
          value={language}
          onChange={(e) => dispatch(setLanguage(e.target.value as Language))}
        >
          {LANGUAGES.map((code) => (
            <option key={code} value={code}>
              {LANGUAGE_NAMES[code]}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="icon-btn"
          aria-label={t(dark ? 'header.light' : 'header.dark')}
          onClick={() => dispatch(setTheme(dark ? 'light' : 'dark'))}
        >
          {dark ? <Sun className="size-5" aria-hidden /> : <Moon className="size-5" aria-hidden />}
        </button>
        <Link href="/settings" className="icon-btn max-sm:hidden" aria-label={t('nav.settings')} onClick={clear}>
          <Settings className="size-5" aria-hidden />
        </Link>
        <Link
          href="/account"
          onClick={clear}
          className="icon-btn"
          aria-label={user ? t('header.accountOf', { name: user.name }) : t('header.signIn')}
        >
          {user ? (
            <span
              className="flex size-8 items-center justify-center rounded-full text-sm font-bold uppercase text-white"
              style={{ background: user.avatarColor }}
            >
              {user.name.charAt(0)}
            </span>
          ) : (
            <UserRound className="size-5" aria-hidden />
          )}
        </Link>
      </div>
    </header>
  );
}
