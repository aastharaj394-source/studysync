import { Link } from "react-router-dom";
import { ArrowRight, Bookmark, CheckCircle2, Layers } from "lucide-react";
import {
  SUBJECT_ACCENTS,
  SUBJECT_ICONS,
} from "@/features/study-materials/components/subject-visuals";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { SubjectMeta, SubjectProgressSummary } from "@/features/study-materials/types";
import { cn } from "@/lib/utils";

interface SubjectCardProps {
  subject: SubjectMeta;
  summary: SubjectProgressSummary;
  className?: string;
}

export function SubjectCard({ subject, summary, className }: SubjectCardProps) {
  const Icon = SUBJECT_ICONS[subject.slug];
  const accent = SUBJECT_ACCENTS[subject.accent];
  const hasStarted = summary.completedCount > 0 || summary.inProgressCount > 0;
  const isComplete = summary.totalTopics > 0 && summary.completedCount >= summary.totalTopics;

  return (
    <Link
      to={`/resources/${subject.slug}`}
      className={cn(
        "group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <Card
        className={cn(
          "flex h-full flex-col transition-all duration-200 studysync-card-hover",
          accent.borderHover,
        )}
      >
        <CardContent className="flex h-full flex-col justify-between gap-5 p-5">
          <div className="space-y-3.5">
            <div className="flex items-start justify-between gap-3">
              <span
                className={cn(
                  "inline-flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-[1.03]",
                  accent.iconWrap,
                )}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>

              <div className="flex items-center gap-1.5">
                {summary.bookmarkedCount > 0 && (
                  <Badge variant="outline" className="gap-1">
                    <Bookmark className="h-3 w-3 text-primary fill-primary/20" aria-hidden="true" />
                    {summary.bookmarkedCount}
                  </Badge>
                )}
                <Badge variant={accent.badgeVariant}>{subject.code}</Badge>
              </div>
            </div>

            <div className="space-y-1.5">
              <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-foreground transition-colors group-hover:text-primary">
                {subject.title}
              </h2>
              <p className="line-clamp-3 text-[13.5px] leading-relaxed text-muted-foreground">
                {subject.description}
              </p>
            </div>
          </div>

          <div className="space-y-3 border-t border-border/75 pt-3.5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                {subject.unitCount} units · {subject.topicCount} topics
              </span>
              <span className="font-mono font-semibold tabular-nums text-foreground">
                {summary.completedCount}/{summary.totalTopics}
              </span>
            </div>

            <Progress
              value={summary.completionPercent}
              variant={accent.barVariant}
              label={`${subject.title} progress`}
            />

            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 font-medium text-muted-foreground">
                {isComplete ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
                    All topics complete
                  </>
                ) : (
                  `${summary.completionPercent}% complete`
                )}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-primary">
                {isComplete ? "Review" : hasStarted ? "Continue" : "Start learning"}
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
