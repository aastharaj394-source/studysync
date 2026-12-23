import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme, type Theme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";

const THEME_OPTIONS: ReadonlyArray<{ value: Theme; label: string; icon: typeof Sun }> = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

interface ThemeToggleProps {
  className?: string;
  variant?: "compact" | "full";
}

export function ThemeToggle({ className, variant = "compact" }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();
  const isCompact = variant === "compact";

  return (
    <div
      role="radiogroup"
      aria-label="Color theme"
      className={cn(
        "inline-flex items-center rounded-xl border border-border bg-muted/65 p-0.5",
        !isCompact && "p-1 bg-card shadow-[0_1px_2px_rgba(17,27,53,0.03)]",
        className,
      )}
    >
      {THEME_OPTIONS.map(({ value, label, icon: Icon }) => {
        const active = theme === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={`Switch to ${label} theme`}
            title={`${label} theme`}
            onClick={() => setTheme(value)}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 rounded-[10px] font-medium transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isCompact ? "h-8 w-8" : "px-3 py-1.5 text-xs",
              active
                ? "bg-card text-foreground shadow-[0_1px_3px_rgba(17,27,53,0.12)]"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {!isCompact && <span>{label}</span>}
          </button>
        );
      })}
    </div>
  );
}
