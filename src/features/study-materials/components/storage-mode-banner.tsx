import { AlertCircle, CloudCheck, HardDrive } from "lucide-react";
import type { ProgressStorageMode } from "@/features/study-materials/types";
import { cn } from "@/lib/utils";

interface StorageModeBannerProps {
  mode: ProgressStorageMode;
  notice?: string | null;
  className?: string;
}

export function StorageModeBanner({ mode, notice, className }: StorageModeBannerProps) {
  if (mode === "supabase") {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-2 rounded-full border border-teal/20 bg-teal-soft/75 px-3 py-1 text-xs font-medium text-teal-foreground",
          className,
        )}
      >
        <CloudCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Synced with your StudySync account</span>
      </div>
    );
  }

  if (mode === "error") {
    return (
      <div
        role="alert"
        className={cn(
          "flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-destructive-soft/60 px-3.5 py-2.5 text-xs leading-relaxed text-destructive",
          className,
        )}
      >
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{notice ?? "Could not sync study progress right now. Changes remain local."}</span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-start gap-2.5 rounded-xl border border-border bg-muted/55 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground",
        className,
      )}
    >
      <HardDrive className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
      <span>
        {notice ??
          "Progress and bookmarks are saved locally in this browser until cloud sync is enabled."}
      </span>
    </div>
  );
}
