import { ExternalLink } from "lucide-react";
import { RESOURCE_KIND_META } from "@/features/study-materials/components/subject-visuals";
import { Badge } from "@/components/ui/badge";
import type { ExternalResource } from "@/features/study-materials/types";
import { cn } from "@/lib/utils";

interface ResourceLinkCardProps {
  resource: ExternalResource;
  className?: string;
}

export function ResourceLinkCard({ resource, className }: ResourceLinkCardProps) {
  const kindMeta = RESOURCE_KIND_META[resource.kind];
  const Icon = kindMeta.icon;

  return (
    <a
      href={resource.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "group flex h-full flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-4 transition-all duration-150 hover:border-primary/40 hover:bg-muted/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            <Badge variant="outline">{kindMeta.label}</Badge>
            {resource.isFree && <Badge variant="teal">Free</Badge>}
          </div>
        </div>

        <div className="space-y-1">
          <h4 className="font-display text-sm font-semibold leading-snug text-foreground group-hover:text-primary transition-colors">
            {resource.title}
          </h4>
          <p className="text-xs leading-relaxed text-muted-foreground">{resource.description}</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-2.5 text-[11.5px]">
        <span className="truncate font-medium text-muted-foreground">
          Source: {resource.source}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-primary">
          Open
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </span>
      </div>
    </a>
  );
}
