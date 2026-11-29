'use client';

import { Check, X } from 'lucide-react';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { resetOrder } from '@/store/slices/feedSlice';
import {
  LANGUAGES,
  addHashtag,
  removeHashtag,
  resetPreferences,
  setLanguage,
  setLiveUpdates,
  setTheme,
  toggleCategory,
  toggleSource,
  type Language,
} from '@/store/slices/preferencesSlice';
import { CATEGORIES, CONTENT_TYPES } from '@/types/content';
import { PageHeading } from './common/States';
import { LANGUAGE_NAMES } from './layout/Header';

function Group({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  const id = useId();
  return (
    <section className="panel" aria-labelledby={id}>
      <h2 id={id} className="font-semibold">{title}</h2>
      {hint && <p className="text-sm text-muted">{hint}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-2">{children}</div>
    </section>
  );
}

function Toggle({ pressed, label, onClick }: { pressed: boolean; label: string; onClick: () => void }) {
  return (
    <button type="button" className="chip inline-flex items-center gap-1.5" aria-pressed={pressed} onClick={onClick}>
      {pressed && <Check className="size-4" aria-hidden />}
      {label}
    </button>
  );
}

export function SettingsPanel() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const prefs = useAppSelector((s) => s.preferences);
  const [tag, setTag] = useState('');

  return (
    <div className="max-w-3xl">
      <PageHeading title={t('settings.title')} subtitle={t('settings.subtitle')} />
      <div className="space-y-4">
        <Group title={t('settings.categories')} hint={t('settings.categoriesHint')}>
          {CATEGORIES.map((c) => (
            <Toggle key={c} label={t(`category.${c}`)} pressed={prefs.categories.includes(c)} onClick={() => dispatch(toggleCategory(c))} />
          ))}
        </Group>

        <Group title={t('settings.sources')} hint={t('settings.categoriesHint')}>
          {CONTENT_TYPES.map((s) => (
            <Toggle key={s} label={t(`type.${s}`)} pressed={prefs.sources.includes(s)} onClick={() => dispatch(toggleSource(s))} />
          ))}
        </Group>

        <Group title={t('settings.hashtags')}>
          <ul className="flex flex-wrap gap-2">
            {prefs.hashtags.map((h) => (
              <li key={h} className="inline-flex items-center gap-1 rounded-full bg-surface-2 py-1 pl-3 pr-1 text-sm">
                #{h}
                <button type="button" className="rounded-full p-1" aria-label={t('settings.remove', { tag: h })} onClick={() => dispatch(removeHashtag(h))}>
                  <X className="size-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
          <form
            className="flex w-full max-w-sm gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              dispatch(addHashtag(tag));
              setTag('');
            }}
          >
            <input className="field" value={tag} maxLength={31} placeholder="#astronomy" aria-label={t('settings.hashtagLabel')} onChange={(e) => setTag(e.target.value)} />
            <button type="submit" className="btn">{t('settings.add')}</button>
          </form>
        </Group>

        <Group title={t('settings.appearance')}>
          {(['light', 'dark', 'system'] as const).map((theme) => (
            <Toggle key={theme} label={t(`settings.theme.${theme}`)} pressed={prefs.theme === theme} onClick={() => dispatch(setTheme(theme))} />
          ))}
        </Group>

        <Group title={t('header.language')}>
          <select className="field max-w-xs" aria-label={t('header.language')} value={prefs.language} onChange={(e) => dispatch(setLanguage(e.target.value as Language))}>
            {LANGUAGES.map((code) => (
              <option key={code} value={code}>{LANGUAGE_NAMES[code]}</option>
            ))}
          </select>
        </Group>

        <section className="panel flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-3 font-medium">
            <input type="checkbox" className="size-5 accent-[var(--accent)]" checked={prefs.liveUpdates} onChange={(e) => dispatch(setLiveUpdates(e.target.checked))} />
            {t('settings.live')}
          </label>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              dispatch(resetPreferences());
              dispatch(resetOrder());
            }}
          >
            {t('settings.reset')}
          </button>
        </section>
      </div>
    </div>
  );
}
