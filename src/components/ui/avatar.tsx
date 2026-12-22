import { cn } from "@/lib/utils";

interface AvatarProps {
  initials: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

const SIZE_STYLES = {
  sm: "h-8 w-8 text-xs",
  md: "h-9 w-9 text-xs",
  lg: "h-12 w-12 text-sm",
} as const;

export function Avatar({ initials, className, size = "md" }: AvatarProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary via-lavender to-teal font-display font-bold text-white shadow-xs",
        SIZE_STYLES[size],
        className,
      )}
    >
      {initials.slice(0, 2).toUpperCase()}
    </div>
  );
}
