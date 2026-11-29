'use client';

import { Flame, Heart, LayoutGrid, Settings, UserRound, X, Activity } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setSearchInput } from '@/store/slices/searchSlice';

const LINKS = [
  { href: '/', key: 'nav.feed', Icon: LayoutGrid },
  { href: '/trending', key: 'nav.trending', Icon: Flame },
  { href: '/favorites', key: 'nav.favorites', Icon: Heart },
  { href: '/settings', key: 'nav.settings', Icon: Settings },
  { href: '/account', key: 'nav.account', Icon: UserRound },
] as const;

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const favorites = useAppSelector((s) => s.favorites.items.length);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <>
      {open && <div aria-hidden className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={onClose} />}
      {/* `invisible` removes the closed mobile drawer from the tab order. */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-surface p-4 transition-[transform,visibility] duration-300 md:visible md:translate-x-0 ${open ? 'visible translate-x-0' : 'invisible -translate-x-full'}`}
      >
        <div className="mb-8 flex items-center justify-between">
          <span className="flex items-center gap-2 text-xl font-bold">
            <span className="rounded-lg bg-accent p-1.5 text-on-accent">
              <Activity className="size-5" aria-hidden />
            </span>
            {t('app.name')}
          </span>
          <button type="button" className="icon-btn md:hidden" aria-label={t('nav.close')} onClick={onClose}>
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <nav aria-label={t('nav.label')}>
          <ul className="space-y-1">
            {LINKS.map(({ href, key, Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={pathname === href ? 'page' : undefined}
                  onClick={() => {
                    dispatch(setSearchInput(''));
                    onClose();
                  }}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition hover:bg-surface-2 hover:text-text aria-[current=page]:bg-accent aria-[current=page]:text-on-accent"
                >
                  <Icon className="size-5" aria-hidden />
                  {t(key)}
                  {href === '/favorites' && favorites > 0 && (
                    <span className="ml-auto rounded-full bg-surface-2 px-2 text-xs text-text">{favorites}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
}
