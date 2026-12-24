import React from 'react';

export function Card({ className = '', style, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`kz-card ${className}`} style={style} {...props} />;
}

export function DarkCard({ className = '', style, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`kz-dark-card ${className}`} style={style} {...props} />;
}

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="kz-section-label">{children}</p>;
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="kz-eyebrow">
      <span className="kz-eyebrow-line" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

export type BadgeTone = 'default' | 'accent' | 'success' | 'warning' | 'danger';

const TONE_STYLES: Record<BadgeTone, React.CSSProperties> = {
  default: { background: 'var(--surface-2)', color: 'var(--ink)', borderColor: 'var(--line)' },
  accent: { background: 'var(--accent-soft)', color: 'var(--primary)', borderColor: 'var(--accent)' },
  success: { background: 'var(--success-soft)', color: 'var(--success)', borderColor: 'var(--success)' },
  warning: { background: 'var(--warning-soft)', color: 'var(--warning)', borderColor: 'var(--warning)' },
  danger: { background: 'var(--danger-soft)', color: 'var(--danger)', borderColor: 'var(--danger)' },
};

export function Badge({
  tone = 'default',
  className = '',
  style,
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${className}`}
      style={{ ...TONE_STYLES[tone], ...style }}
    >
      {children}
    </span>
  );
}
