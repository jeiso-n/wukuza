import React from 'react';
import { X } from 'lucide-react';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  labelledBy?: string;
}

export function Dialog({ open, onClose, title, children }: DialogProps) {
  if (!open) return null;
  const titleId = `dialog-title-${title.replace(/\s+/g, '-').toLowerCase()}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="presentation">
      <div
        className="absolute inset-0"
        style={{ background: 'var(--overlay)' }}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="kz-card relative w-full max-w-md p-6"
        style={{ boxShadow: 'var(--shadow)' }}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id={titleId} className="font-display text-lg font-bold tracking-tight">
            {title}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="kz-icon-btn">
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Tooltip({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <span className="group/tooltip relative inline-flex" tabIndex={0} aria-label={label}>
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg border px-2.5 py-1 text-[11px] font-medium opacity-0 transition-opacity duration-150 group-hover/tooltip:opacity-100 group-focus-within/tooltip:opacity-100"
        style={{
          background: 'var(--surface-2)',
          borderColor: 'var(--line-strong)',
          color: 'var(--ink)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        {label}
      </span>
    </span>
  );
}
