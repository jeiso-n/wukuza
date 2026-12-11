import { useState } from 'react';

interface AvatarProps {
  src?: string;
  avatarUrl?: string;
  name: string;
  initials: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  sm: 'h-9 w-9 text-xs',
  md: 'h-12 w-12 text-sm',
  lg: 'h-16 w-16 text-lg',
};

export function Avatar({ src, avatarUrl, name, initials, size = 'md' }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = src ?? avatarUrl;

  if (resolvedSrc && !failed) {
    return (
      <img
        src={resolvedSrc}
        alt={`${name} portrait`}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${SIZE_CLASSES[size]} shrink-0 rounded-full border-2 object-cover`}
        style={{ borderColor: 'var(--surface)', background: 'var(--surface-2)' }}
      />
    );
  }

  return (
    <div
      aria-label={`${name} avatar`}
      className={`${SIZE_CLASSES[size]} shrink-0 flex items-center justify-center rounded-full border-2 font-display font-bold`}
      style={{ borderColor: 'var(--surface)', background: 'var(--primary)', color: 'var(--primary-ink)' }}
    >
      {initials}
    </div>
  );
}
