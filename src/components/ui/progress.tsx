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
  royal: "bg-primary",
  lavender: "bg-lavender",
  teal: "bg-teal",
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
      className={cn("h-2 w-full overflow-hidden rounded-full bg-muted", className)}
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
