interface KuzavaneLogoProps {
  size?: number;
  variant?: 'auto' | 'light' | 'dark' | 'badge';
  showWordmark?: boolean;
  showTagline?: boolean;
  theme?: 'light' | 'dark';
  className?: string;
}

/**
 * Renders the official Kuzavane KV symbol derived directly from `brand_logo.jpg`
 * (K = KUZA/Growth, V = VANE/Direction, upward arrow = progress).
 * Preserves exact original symbol geometry with clear-space padding across light & dark surfaces.
 */
export function KuzavaneLogo({
  size = 32,
  variant = 'auto',
  showWordmark = false,
  showTagline = false,
  theme = 'light',
  className = '',
}: KuzavaneLogoProps) {
  const resolvedVariant =
    variant === 'auto' ? (theme === 'dark' ? 'dark' : 'light') : variant;

  const src =
    resolvedVariant === 'badge'
      ? '/kuzavane-favicon.png'
      : resolvedVariant === 'dark'
        ? '/kuzavane-mark-dark.png'
        : '/kuzavane-mark-light.png';

  const markEl =
    resolvedVariant === 'badge' ? (
      <img
        src={src}
        alt="Kuzavane KV logo"
        width={size}
        height={size}
        className="shrink-0 rounded-lg object-contain ring-1 ring-black/10"
        style={{ width: size, height: size }}
      />
    ) : (
      <span
        className="inline-flex shrink-0 items-center justify-center rounded-lg"
        style={{ width: size, height: size, padding: Math.max(2, Math.round(size * 0.08)) }}
      >
        <img
          src={src}
          alt="Kuzavane KV logo"
          width={size}
          height={size}
          className="h-full w-full object-contain"
        />
      </span>
    );

  if (!showWordmark) {
    return <span className={`inline-flex items-center ${className}`}>{markEl}</span>;
  }

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap ${className}`}>
      {markEl}
      <span className="flex flex-col leading-none">
        <span
          className="font-display text-[13px] font-bold tracking-[0.14em] uppercase"
          style={{ color: resolvedVariant === 'dark' ? '#f2f3ed' : 'var(--ink)' }}
        >
          KUZAVANE
        </span>
        {showTagline && (
          <span
            className="mt-1 text-[10px] font-medium tracking-[0.04em]"
            style={{ color: resolvedVariant === 'dark' ? 'rgba(242,243,237,0.65)' : 'var(--muted)' }}
          >
            Grow with Direction
          </span>
        )}
      </span>
    </span>
  );
}
