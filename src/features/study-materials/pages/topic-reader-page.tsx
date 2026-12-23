import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  ExternalLink,
  ListTree,
} from "lucide-react";
import { TopicReaderSkeleton } from "@/features/study-materials/components/materials-skeleton";
import { NoteBlockRenderer } from "@/features/study-materials/components/note-block-renderer";
import { ResourceLinkCard } from "@/features/study-materials/components/resource-link-card";
import { StorageModeBanner } from "@/features/study-materials/components/storage-mode-banner";
import {
  DIFFICULTY_BADGE_VARIANT,
  extractTopicToc,
  findTopicNeighbors,
  SUBJECT_ACCENTS,
} from "@/features/study-materials/components/subject-visuals";
import { isSubjectAvailable, loadStudySubject } from "@/features/study-materials/data";
import { useStudyProgress } from "@/features/study-materials/hooks/use-study-progress";
import type { StudySubject } from "@/features/study-materials/types";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function TopicReaderPage() {
  const { subjectSlug = "", topicSlug = "" } = useParams();
  const validSlug = isSubjectAvailable(subjectSlug) ? subjectSlug : null;

  const {
    loading: progressLoading,
    storageMode,
    notice,
    error: progressError,
    getTopicProgress,
    toggleBookmark,
    toggleTopicComplete,
    markTopicViewed,
  } = useStudyProgress();

  const [subject, setSubject] = useState<StudySubject | null>(null);
  const [loadedSlug, setLoadedSlug] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const lastMarkedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!validSlug) {
      return;
    }

    let active = true;
    void loadStudySubject(validSlug)
      .then((loaded) => {
        if (!active) return;
        setSubject(loaded);
        setLoadedSlug(validSlug);
        setLoadError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : "Could not load topic notes.");
        setLoadedSlug(validSlug);
      });

    return () => {
      active = false;
    };
  }, [validSlug]);

  const loading = Boolean(validSlug && loadedSlug !== validSlug);

  const neighbors = useMemo(
    () => (subject ? findTopicNeighbors(subject, topicSlug) : null),
    [subject, topicSlug],
  );
  const topic = neighbors?.current ?? null;
  const toc = useMemo(() => (topic ? extractTopicToc(topic.blocks) : []), [topic]);

  // Mark topic viewed once per visit after progress state has hydrated
  useEffect(() => {
    if (!topic || !validSlug || progressLoading) {
      return;
    }
    const visitKey = `${validSlug}:${topic.id}`;
    if (lastMarkedRef.current === visitKey) {
      return;
    }
    lastMarkedRef.current = visitKey;
    void markTopicViewed(validSlug, topic.id);
  }, [topic, validSlug, progressLoading, markTopicViewed]);

  // Smooth scroll reading progress indicator
  useEffect(() => {
    function updateScrollProgress() {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollProgress(100);
        return;
      }
      setScrollProgress(Math.min(100, Math.max(0, Math.round((scrollTop / docHeight) * 100))));
    }

    const raf = window.requestAnimationFrame(updateScrollProgress);
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    window.addEventListener("resize", updateScrollProgress, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", updateScrollProgress);
      window.removeEventListener("resize", updateScrollProgress);
    };
  }, [topicSlug]);

  if (!validSlug) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" asChild className="-ml-2">
          <Link to="/resources">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Study Materials
          </Link>
        </Button>
        <EmptyState
          title="Subject not found"
          description={`"${subjectSlug}" is not a valid Study Materials subject.`}
          action={
            <Button asChild>
              <Link to="/resources">Browse Study Materials</Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (loading) {
    return <TopicReaderSkeleton />;
  }

  if (loadError || !subject) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" asChild className="-ml-2">
          <Link to={`/resources/${validSlug}`}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to subject
          </Link>
        </Button>
        <ErrorState
          title="Unable to load topic"
          message={loadError ?? "Could not load this topic right now."}
        />
      </div>
    );
  }

  if (!topic || !neighbors) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" asChild className="-ml-2">
          <Link to={`/resources/${subject.slug}`}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to {subject.title}
          </Link>
        </Button>
        <EmptyState
          title="Topic not found"
          description={`We could not find "${topicSlug}" inside ${subject.title}.`}
          action={
            <Button asChild>
              <Link to={`/resources/${subject.slug}`}>View all {subject.shortTitle} topics</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const record = getTopicProgress(subject.slug, topic.id);
  const isCompleted = record.status === "completed";
  const isBookmarked = record.is_bookmarked;
  const accent = SUBJECT_ACCENTS[subject.accent];

  return (
    <div className="space-y-6">
      {/* Top sticky reading progress bar flush below 60px AppShell header */}
      <div
        role="progressbar"
        aria-label="Reading progress"
        aria-valuenow={scrollProgress}
        aria-valuemin={0}
        aria-valuemax={100}
        className="sticky top-[60px] z-20 -mx-4 -mt-7 h-1 bg-muted/80 sm:-mx-6 lg:-mx-10 lg:-mt-8"
      >
        <div
          className="h-full bg-gradient-to-r from-primary to-teal transition-[width] duration-150"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link to="/resources" className="font-medium hover:text-primary transition-colors">
          Study Materials
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link
          to={`/resources/${subject.slug}`}
          className="font-medium hover:text-primary transition-colors"
        >
          {subject.shortTitle}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Unit {topic.unitNumber}</span>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="truncate font-semibold text-foreground">{topic.title}</span>
      </nav>

      {/* Topic Header */}
      <header className="space-y-4 rounded-2xl border border-border bg-card p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant={accent.badgeVariant}>
              {subject.code} · Unit {topic.unitNumber}
            </Badge>
            <Badge variant={DIFFICULTY_BADGE_VARIANT[topic.difficulty]}>{topic.difficulty}</Badge>
            <span className="inline-flex items-center gap-1 px-1.5 text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {topic.estimatedMinutes} min read
            </span>
            <span className="text-xs text-muted-foreground">
              · Topic {neighbors.index + 1} of {neighbors.total}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant={isBookmarked ? "default" : "outline"}
              size="sm"
              aria-pressed={isBookmarked}
              onClick={() => void toggleBookmark(subject.slug, topic.id)}
            >
              <Bookmark
                className={cn("h-4 w-4", isBookmarked && "fill-current")}
                aria-hidden="true"
              />
              {isBookmarked ? "Bookmarked" : "Bookmark"}
            </Button>

            <Button
              type="button"
              variant={isCompleted ? "secondary" : "default"}
              size="sm"
              aria-pressed={isCompleted}
              onClick={() => void toggleTopicComplete(subject.slug, topic.id)}
              className={cn(
                isCompleted &&
                  "border border-teal/30 bg-teal-soft text-teal-foreground hover:bg-teal-soft/80",
              )}
            >
              {isCompleted ? (
                <>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Completed
                </>
              ) : (
                <>
                  <Circle className="h-4 w-4" aria-hidden="true" />
                  Mark as Complete
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="font-display text-2xl font-bold tracking-[-0.025em] text-foreground sm:text-3xl">
            {topic.title}
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {topic.summary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {topic.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
            >
              #{tag}
            </span>
          ))}
        </div>
      </header>

      <StorageModeBanner mode={storageMode} notice={progressError ?? notice} />

      {/* Reader Content + Sticky Table of Contents */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {toc.length > 0 && (
          <aside className="min-w-0 lg:col-span-4 lg:order-2">
            <div className="rounded-2xl border border-border bg-card p-4 lg:sticky lg:top-24">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ListTree className="h-4 w-4 text-primary" aria-hidden="true" />
                  <h2 className="font-display text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    On This Page
                  </h2>
                </div>
                <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                  {scrollProgress}%
                </span>
              </div>
              <nav aria-label="Table of contents">
                <ul className="space-y-1.5">
                  {toc.map((entry) => (
                    <li key={entry.id}>
                      <a
                        href={`#${entry.id}`}
                        className="block rounded-lg px-2.5 py-1.5 text-[13px] leading-snug text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {entry.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </aside>
        )}

        <div
          className={cn(
            "min-w-0 space-y-8",
            toc.length > 0 ? "lg:col-span-8 lg:order-1" : "lg:col-span-12",
          )}
        >
          <article
            aria-label="Topic notes"
            className="min-w-0 overflow-hidden rounded-2xl border border-border bg-card p-4 sm:p-7"
          >
            <NoteBlockRenderer blocks={topic.blocks} />
          </article>

          {/* Related Free Resources */}
          {topic.resources.length > 0 && (
            <section aria-labelledby="topic-resources-heading" className="space-y-3.5">
              <div className="flex items-center gap-2">
                <ExternalLink className="h-4 w-4 text-primary" aria-hidden="true" />
                <h2
                  id="topic-resources-heading"
                  className="font-display text-base font-bold text-foreground"
                >
                  Related Free Resources
                </h2>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {topic.resources.map((resource) => (
                  <ResourceLinkCard key={resource.id} resource={resource} />
                ))}
              </div>
            </section>
          )}

          {/* Mark as Complete CTA Card */}
          <div className="flex flex-col gap-4 rounded-2xl border border-border bg-muted/35 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="font-display text-sm font-bold text-foreground">
                {isCompleted ? "Great work — topic completed!" : "Finished reading this topic?"}
              </p>
              <p className="text-xs text-muted-foreground">
                {isCompleted
                  ? "You can review it anytime or move straight to the next topic."
                  : "Mark it complete to update your subject progress tracker."}
              </p>
            </div>
            <Button
              type="button"
              variant={isCompleted ? "outline" : "default"}
              onClick={() => void toggleTopicComplete(subject.slug, topic.id)}
              className="shrink-0"
            >
              {isCompleted ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-teal" aria-hidden="true" />
                  Completed (Undo)
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Mark as Complete
                </>
              )}
            </Button>
          </div>

          {/* Previous / Next Topic Navigation */}
          <nav
            aria-label="Topic pagination"
            className="grid gap-3 border-t border-border pt-5 sm:grid-cols-2"
          >
            {neighbors.previous ? (
              <Link
                to={`/resources/${subject.slug}/${neighbors.previous.slug}`}
                className="group flex flex-col gap-1 rounded-2xl border border-border bg-card p-4 transition-all hover:border-primary/40 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Previous topic
                </span>
                <span className="font-display text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                  {neighbors.previous.title}
                </span>
              </Link>
            ) : (
              <Link
                to={`/resources/${subject.slug}`}
                className="group flex flex-col gap-1 rounded-2xl border border-border bg-card p-4 transition-all hover:border-primary/40 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Back to overview
                </span>
                <span className="font-display text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                  {subject.title}
                </span>
              </Link>
            )}

            {neighbors.next ? (
              <Link
                to={`/resources/${subject.slug}/${neighbors.next.slug}`}
                className="group flex flex-col items-end gap-1 rounded-2xl border border-border bg-card p-4 text-right transition-all hover:border-primary/40 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                  Next topic
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="font-display text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                  {neighbors.next.title}
                </span>
              </Link>
            ) : (
              <Link
                to="/resources"
                className="group flex flex-col items-end gap-1 rounded-2xl border border-border bg-card p-4 text-right transition-all hover:border-primary/40 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                  End of {subject.shortTitle}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="font-display text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                  Explore other subjects
                </span>
              </Link>
            )}
          </nav>
        </div>
      </div>
    </div>
  );
}
