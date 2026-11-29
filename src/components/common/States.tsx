'use client';

import { AlertTriangle, Inbox, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function Spinner({ label }: { label?: string }) {
  const { t } = useTranslation();
  return (
    <div role="status" className="flex justify-center py-6">
      <Loader2 className="size-7 animate-spin text-accent" aria-hidden />
      <span className="sr-only">{label ?? t('state.loading')}</span>
    </div>
  );
}

export function SkeletonGrid() {
  const { t } = useTranslation();
  return (
    <div role="status" className="card-grid">
      <span className="sr-only">{t('state.loading')}</span>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} aria-hidden className="animate-pulse overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="aspect-video bg-surface-2" />
          <div className="space-y-3 p-4">
            <div className="h-4 w-3/4 rounded bg-surface-2" />
            <div className="h-3 rounded bg-surface-2" />
            <div className="h-3 w-1/2 rounded bg-surface-2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ title, hint, children }: { title: string; hint: string; children?: React.ReactNode }) {
  return (
    <div className="panel flex flex-col items-center gap-2 py-14 text-center">
      <Inbox className="size-10 text-muted" aria-hidden />
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="max-w-sm text-sm text-muted">{hint}</p>
      {children}
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <div role="alert" className="panel flex flex-col items-center gap-2 py-14 text-center">
      <AlertTriangle className="size-10 text-danger" aria-hidden />
      <h2 className="text-lg font-semibold">{t('state.error')}</h2>
      <p className="text-sm text-muted">{t('state.errorHint')}</p>
      <button type="button" className="btn mt-2" onClick={onRetry}>
        {t('state.retry')}
      </button>
    </div>
  );
}

export function PageHeading({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 max-w-2xl text-sm text-muted">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

/** A labelled row of single-choice filter buttons. */
export function FilterChips<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="mb-5 flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className="chip"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
