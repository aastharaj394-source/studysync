import { cn } from "@/lib/utils";

interface BrandMarkProps {
  className?: string;
  showWordmark?: boolean;
  subtitle?: string;
}

export function BrandMark({ className, showWordmark = true, subtitle }: BrandMarkProps) {
  return (
    <div className={cn("inline-flex items-center gap-3", className)}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="h-9 w-9 shrink-0 rounded-xl shadow-sm"
      >
        <defs>
          <linearGradient
            id="brand-bg"
            x1="0"
            y1="0"
            x2="64"
            y2="64"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#0B132B" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </linearGradient>
          <linearGradient
            id="brand-stroke"
            x1="14"
            y1="16"
            x2="50"
            y2="48"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="55%" stopColor="#7C6CF6" />
            <stop offset="100%" stopColor="#14B8A6" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="url(#brand-bg)" />
        <path
          d="M42.5 21.5C42.5 17.91 38.02 15 32 15C25.98 15 21.5 17.91 21.5 21.5C21.5 29 42.5 26 42.5 39.5C42.5 44.19 37.8 48 32 48C26.2 48 21.5 44.5 21.5 40.5"
          stroke="url(#brand-stroke)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle cx="46" cy="18" r="4" fill="#14B8A6" />
      </svg>
      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span className="font-display text-lg font-bold tracking-tight text-foreground">
            Study<span className="text-primary">Sync</span>
          </span>
          {subtitle && (
            <span className="mt-1 text-[11px] font-medium text-muted-foreground">{subtitle}</span>
          )}
        </div>
      )}
    </div>
  );
}
