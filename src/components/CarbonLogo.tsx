interface CarbonLogoProps {
  size?: number;
  className?: string;
}

export function CarbonLogo({ size = 28, className = '' }: CarbonLogoProps) {
  return (
    <img
      src="/carbon-logo.jpg"
      alt="CARBON logo"
      width={size}
      height={size}
      className={`shrink-0 rounded-md object-cover ring-1 ring-[#22D399]/25 ${className}`}
    />
  );
}
