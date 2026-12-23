import { Link } from "react-router-dom";
import { ArrowRight, Bookmark, CheckCircle2, Circle, Clock } from "lucide-react";
import {
  DIFFICULTY_BADGE_VARIANT,
  STATUS_LABELS,
  stripInlineBackticks,
} from "@/features/study-materials/components/subject-visuals";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { StudyTopic, TopicProgressRecord } from "@/features/study-materials/types";
import { cn } from "@/lib/utils";

interface TopicRowCardProps {
  topic: StudyTopic;
  progress: TopicProgressRecord;
  showSubjectBadge?: boolean;
  onToggleBookmark: (topic: StudyTopic) => void;
  onToggleComplete: (topic: StudyTopic) => void;
}

export function TopicRowCard({
  topic,
  progress,
  showSubjectBadge = false,
  onToggleBookmark,
  onToggleComplete,
}: TopicRowCardProps) {
  const isCompleted = progress.status === "completed";
  const isInProgress = progress.status === "in_progress";
  const isBookmarked = progress.is_bookmarked;

  return (
    <article
      className={cn(
        "group flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 transition-all duration-150 hover:border-border-strong sm:flex-row sm:items-start sm:justify-between",
        isCompleted && "bg-muted/30 border-border/80",
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <button
          type="button"
          onClick={() => onToggleComplete(topic)}
          aria-pressed={isCompleted}
          aria-label={
            isCompleted
              ? `Mark "${topic.title}" as incomplete`
              : `Mark "${topic.title}" as complete`
          }
          className="mt-0.5 shrink-0 rounded-full p-0.5 text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
        >
          {isCompleted ? (
            <CheckCircle2 className="h-5 w-5 text-teal" aria-hidden="true" />
          ) : (
            <Circle className={cn("h-5 w-5", isInProgress && "text-primary")} aria-hidden="true" />
          )}
        </button>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {showSubjectBadge && (
              <Badge variant="navy" className="uppercase">
                {topic.subjectSlug}
              </Badge>
            )}
            <Badge variant="outline">Unit {topic.unitNumber}</Badge>
            <Badge variant={DIFFICULTY_BADGE_VARIANT[topic.difficulty]}>{topic.difficulty}</Badge>
            {isCompleted && <Badge variant="teal">{STATUS_LABELS.completed}</Badge>}
            {isInProgress && <Badge variant="default">{STATUS_LABELS.in_progress}</Badge>}
            <span className="inline-flex items-center gap-1 text-[11.5px] text-muted-foreground">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {topic.estimatedMinutes} min
            </span>
          </div>

          <Link
            to={`/resources/${topic.subjectSlug}/${topic.slug}`}
            className="block rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <h3
              className={cn(
                "font-display text-[15px] font-semibold leading-snug text-foreground transition-colors group-hover:text-primary",
                isCompleted && "text-foreground/85",
              )}
            >
              {topic.title}
            </h3>
            <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
              {stripInlineBackticks(topic.summary)}
            </p>
          </Link>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-end gap-1.5 pl-8 sm:pl-0">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onToggleBookmark(topic)}
          aria-pressed={isBookmarked}
          aria-label={
            isBookmarked ? `Remove bookmark for "${topic.title}"` : `Bookmark "${topic.title}"`
          }
          className={cn(
            "h-9 w-9 rounded-xl",
            isBookmarked
              ? "bg-primary/10 text-primary hover:bg-primary/15"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Bookmark className={cn("h-4 w-4", isBookmarked && "fill-current")} aria-hidden="true" />
        </Button>

        <Button variant="outline" size="sm" asChild className="h-9 rounded-xl">
          <Link to={`/resources/${topic.subjectSlug}/${topic.slug}`}>
            {isCompleted ? "Review" : "Read"}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </article>
  );
}
