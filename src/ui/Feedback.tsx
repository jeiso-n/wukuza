import React from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export function Progress({
  value,
  max = 100,
  label,
  className = '',
}: {
  value: number;
  max?: number;
  label?: string;
  className?: string;
}) {
  const percentage = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label ?? 'Progress'}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      className={`h-2 w-full overflow-hidden rounded-full ${className}`}
      style={{ background: 'var(--surface-2)' }}
    >
      <div
        className="h-full rounded-full transition-all duration-300"
        style={{ width: `${percentage}%`, background: 'var(--accent)' }}
      />
    </div>
  );
}

export function EmptyState({
  title,
  message,
  action,
}: {
  title: string;
  message?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed px-5 py-8 text-center" style={{ borderColor: 'var(--line-strong)' }}>
      <p className="font-display text-sm font-semibold" style={{ color: 'var(--ink)' }}>{title}</p>
      {message ? <p className="max-w-sm text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>{message}</p> : null}
      {action}
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`kz-skeleton ${className}`} />;
}

export type NoticeTone = 'error' | 'success' | 'info';

export function Notice({ tone, children }: { tone: NoticeTone; children: React.ReactNode }) {
  const palette =
    tone === 'error'
      ? { borderColor: 'var(--danger)', background: 'var(--danger-soft)', color: 'var(--danger)' }
      : tone === 'success'
        ? { borderColor: 'var(--success)', background: 'var(--success-soft)', color: 'var(--success)' }
        : { borderColor: 'var(--warning)', background: 'var(--warning-soft)', color: 'var(--warning)' };
  const Icon = tone === 'error' ? AlertCircle : CheckCircle2;
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className="flex items-start gap-2 rounded-xl border p-3 text-xs leading-relaxed"
      style={palette}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{children}</span>
    </div>
  );
}
