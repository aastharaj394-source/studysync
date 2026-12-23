import { cn } from "@/lib/utils";

interface BrandMarkProps {
  className?: string;
  showWordmark?: boolean;
  subtitle?: string;
  inverted?: boolean;
}

export function BrandMark({
  className,
  showWordmark = true,
  subtitle,
  inverted = false,
}: BrandMarkProps) {
  return (
    <div className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="h-9 w-9 shrink-0 rounded-xl border border-[#25216B]/20 shadow-[2px_2px_0_#701C39]"
      >
        <rect width="64" height="64" rx="14" fill="#701C39" />
        <rect
          x="6"
          y="6"
          width="52"
          height="52"
          rx="10"
          stroke="#FFCC32"
          strokeWidth="2.5"
          strokeDasharray="4 4"
        />
        <path
          d="M41 21.5C41 18.2 37.2 15.5 32 15.5C26.8 15.5 23 18.2 23 21.5C23 28.5 41 26 41 39C41 43.2 37 47 32 47C26.8 47 23 43.8 23 40"
          stroke="#FFF2CC"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <circle cx="46" cy="18" r="4" fill="#E72B78" />
        <circle cx="18" cy="46" r="3" fill="#FFCC32" />
      </svg>
      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span
            className={cn(
              "font-editorial text-[19px] font-extrabold tracking-[-0.03em]",
              inverted ? "text-[#FFF2CC]" : "text-[#25216B] dark:text-[#FFF2CC]",
            )}
          >
            Study
            <span className={inverted ? "text-[#FFCC32]" : "text-[#701C39] dark:text-[#FFCC32]"}>
              Sync
            </span>
          </span>
          {subtitle && (
            <span
              className={cn(
                "mt-0.5 text-[11px] font-medium",
                inverted ? "text-[#FFE3EC]" : "text-muted-foreground",
              )}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
