import { cn } from "@/lib/utils";

interface ProgressProps {
  value: number;
  max?: number;
  variant?: "royal" | "lavender" | "teal";
  className?: string;
  indicatorClassName?: string;
  label?: string;
}

const INDICATOR_STYLES = {
  royal: "bg-[#25216B] dark:bg-[#FFCC32]",
  lavender: "bg-[#E72B78] dark:bg-[#FF6BA8]",
  teal: "bg-[#28654A] dark:bg-[#6ED9A5]",
} as const;

export function Progress({
  value,
  max = 100,
  variant = "royal",
  className,
  indicatorClassName,
  label,
}: ProgressProps) {
  const safeMax = max <= 0 ? 100 : max;
  const clamped = Math.min(100, Math.max(0, (value / safeMax) * 100));

  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn(
        "h-2.5 w-full overflow-hidden rounded-full border border-border/70 bg-muted",
        className,
      )}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-500 ease-out",
          INDICATOR_STYLES[variant],
          indicatorClassName,
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
