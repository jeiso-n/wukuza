interface WukuzaLogoProps {
  size?: number;
  showWordmark?: boolean;
  showTagline?: boolean;
  className?: string;
}

/**
 * Renders the official WUKUZA geometric symbol and uppercase wordmark
 * on the dark-only #20221D / #C9ED72 brand identity system.
 */
export function WukuzaLogo({
  size = 32,
  showWordmark = false,
  showTagline = false,
  className = '',
}: WukuzaLogoProps) {
  const markEl = (
    <img
      src="/wukuza-symbol.svg"
      alt="WUKUZA logo"
      width={size}
      height={size}
      className="shrink-0 rounded-lg object-contain ring-1 ring-white/10"
      style={{ width: size, height: size }}
    />
  );

  if (!showWordmark) {
    return <span className={`inline-flex items-center ${className}`}>{markEl}</span>;
  }

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap ${className}`}>
      {markEl}
      <span className="flex flex-col leading-none">
        <span
          className="font-display text-[13px] font-bold tracking-[0.16em] uppercase"
          style={{ color: '#f2f3ed' }}
        >
          WUKUZA
        </span>
        {showTagline && (
          <span
            className="mt-1 text-[10px] font-medium tracking-[0.04em]"
            style={{ color: 'rgba(242, 243, 237, 0.65)' }}
          >
            Grow with Direction
          </span>
        )}
      </span>
    </span>
  );
}
