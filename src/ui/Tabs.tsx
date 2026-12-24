import React from 'react';

export interface TabItem {
  id: string;
  label: string;
}

export interface TabsProps {
  tabs: TabItem[];
  value: string;
  onChange: (id: string) => void;
  ariaLabel?: string;
}

export function Tabs({ tabs, value, onChange, ariaLabel = 'Section' }: TabsProps) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="inline-flex flex-wrap gap-1 rounded-xl border p-1"
      style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
    >
      {tabs.map((tab) => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className="rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
            style={{
              background: active ? 'var(--accent)' : 'transparent',
              color: active ? 'var(--accent-ink)' : 'var(--muted)',
            }}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
