import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Layers,
} from "lucide-react";
import { MaterialsPageSkeleton } from "@/features/study-materials/components/materials-skeleton";
import { ResourceLinkCard } from "@/features/study-materials/components/resource-link-card";
import { StorageModeBanner } from "@/features/study-materials/components/storage-mode-banner";
import {
  flattenSubjectTopics,
  SUBJECT_ACCENTS,
  SUBJECT_ICONS,
} from "@/features/study-materials/components/subject-visuals";
import { TopicRowCard } from "@/features/study-materials/components/topic-row-card";
import { isSubjectAvailable, loadStudySubject } from "@/features/study-materials/data";
import { useStudyProgress } from "@/features/study-materials/hooks/use-study-progress";
import type { StudySubject } from "@/features/study-materials/types";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export function SubjectDetailPage() {
  const { subjectSlug = "" } = useParams();
  const validSlug = isSubjectAvailable(subjectSlug) ? subjectSlug : null;

  const {
    progressMap,
    storageMode,
    notice,
    error: progressError,
    getTopicProgress,
    getSubjectSummary,
    toggleBookmark,
    toggleTopicComplete,
  } = useStudyProgress();

  const [subject, setSubject] = useState<StudySubject | null>(null);
  const [loadedSlug, setLoadedSlug] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>({});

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

        if (loaded && loaded.units[0]) {
          // Expand Unit 1 by default on fresh visit to this subject
          setExpandedMap((prev) => {
            const firstUnitId = loaded.units[0]!.id;
            const hasAnyForSubject = loaded.units.some((u) => u.id in prev);
            if (hasAnyForSubject) return prev;
            return { ...prev, [firstUnitId]: true };
          });
        }
      })
      .catch((err: unknown) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : "Could not load subject notes.");
        setLoadedSlug(validSlug);
      });

    return () => {
      active = false;
    };
  }, [validSlug]);

  const loading = Boolean(validSlug && loadedSlug !== validSlug);

  const nextTopic = useMemo(() => {
    if (!subject) return null;
    const flat = flattenSubjectTopics(subject);
    return flat.find((topic) => progressMap[topic.id]?.status !== "completed") ?? flat[0] ?? null;
  }, [subject, progressMap]);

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
          description={`We could not find a subject called "${subjectSlug}". Pick one of the five core subjects from Study Materials.`}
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
    return <MaterialsPageSkeleton />;
  }

  if (loadError || !subject) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" asChild className="-ml-2">
          <Link to="/resources">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Study Materials
          </Link>
        </Button>
        <ErrorState
          title="Unable to load subject"
          message={loadError ?? "This subject could not be loaded right now."}
        />
      </div>
    );
  }

  const Icon = SUBJECT_ICONS[subject.slug];
  const accent = SUBJECT_ACCENTS[subject.accent];
  const summary = getSubjectSummary(subject.slug, subject.topicCount);
  const allExpanded = subject.units.every((unit) => Boolean(expandedMap[unit.id]));

  function toggleUnit(unitId: string) {
    setExpandedMap((prev) => ({ ...prev, [unitId]: !prev[unitId] }));
  }

  function handleToggleAllUnits() {
    if (!subject) return;
    const nextValue = !allExpanded;
    const updated: Record<string, boolean> = {};
    for (const unit of subject.units) {
      updated[unit.id] = nextValue;
    }
    setExpandedMap((prev) => ({ ...prev, ...updated }));
  }

  return (
    <div className="space-y-7">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link to="/resources" className="font-medium hover:text-primary transition-colors">
          Study Materials
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-semibold text-foreground">{subject.title}</span>
      </nav>

      {/* Subject Hero Overview */}
      <Card className="overflow-hidden studysync-card-surface">
        <CardContent className={cn("p-6 sm:p-7", accent.softBg)}>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={cn(
                    "inline-flex h-11 w-11 items-center justify-center rounded-xl",
                    accent.iconWrap,
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <Badge variant={accent.badgeVariant}>{subject.code}</Badge>
                <Badge variant="outline">
                  <Layers className="h-3 w-3" aria-hidden="true" />
                  {subject.unitCount} units · {subject.topicCount} topics
                </Badge>
              </div>

              <h1 className="font-display text-2xl font-bold tracking-[-0.025em] text-foreground sm:text-3xl">
                {subject.title}
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                {subject.description}
              </p>
            </div>

            <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 lg:w-72 shrink-0">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-muted-foreground">Subject Progress</span>
                <span className="font-mono font-bold tabular-nums text-foreground">
                  {summary.completionPercent}%
                </span>
              </div>
              <Progress
                value={summary.completionPercent}
                variant={accent.barVariant}
                label={`${subject.title} completion`}
              />
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
                  {summary.completedCount}/{summary.totalTopics} complete
                </span>
                <span className="inline-flex items-center gap-1">
                  <Bookmark className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  {summary.bookmarkedCount} saved
                </span>
              </div>

              {nextTopic && (
                <Button asChild size="sm" className="mt-1 w-full">
                  <Link to={`/resources/${subject.slug}/${nextTopic.slug}`}>
                    {summary.completedCount > 0 ? "Continue Learning" : "Start Unit 1"}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <StorageModeBanner mode={storageMode} notice={progressError ?? notice} />

      {/* Four Expandable Units */}
      <section aria-labelledby="units-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="units-heading"
              className="font-display text-lg font-bold tracking-[-0.02em] text-foreground"
            >
              Curriculum Units
            </h2>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Click any unit to expand or collapse its topics.
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={handleToggleAllUnits}>
            {allExpanded ? "Collapse all units" : "Expand all units"}
          </Button>
        </div>

        <div className="space-y-3.5">
          {subject.units.map((unit) => {
            const isExpanded = Boolean(expandedMap[unit.id]);
            const unitCompleted = unit.topics.filter(
              (t) => progressMap[t.id]?.status === "completed",
            ).length;
            const unitPct = unit.topics.length
              ? Math.round((unitCompleted / unit.topics.length) * 100)
              : 0;
            const panelId = `unit-panel-${unit.id}`;

            return (
              <div
                key={unit.id}
                className="overflow-hidden rounded-2xl border border-border bg-card"
              >
                <button
                  type="button"
                  onClick={() => toggleUnit(unit.id)}
                  aria-expanded={isExpanded}
                  aria-controls={panelId}
                  className="flex w-full items-center justify-between gap-4 p-4 text-left transition-colors hover:bg-muted/35 sm:p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring cursor-pointer"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={accent.badgeVariant}>Unit {unit.number}</Badge>
                      <span className="text-xs font-medium text-muted-foreground">
                        {unitCompleted}/{unit.topics.length} completed
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-foreground sm:text-lg">
                      {unit.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-muted-foreground sm:text-[13.5px]">
                      {unit.description}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <div className="hidden w-20 sm:block">
                      <Progress
                        value={unitPct}
                        variant={accent.barVariant}
                        label={`Unit ${unit.number} completion`}
                      />
                    </div>
                    <ChevronDown
                      className={cn(
                        "h-5 w-5 text-muted-foreground transition-transform duration-200",
                        isExpanded && "rotate-180 text-primary",
                      )}
                      aria-hidden="true"
                    />
                  </div>
                </button>

                {isExpanded && (
                  <div
                    id={panelId}
                    className="space-y-3 border-t border-border/80 bg-muted/20 p-4 sm:p-5"
                  >
                    {unit.topics.map((topic) => (
                      <TopicRowCard
                        key={topic.id}
                        topic={topic}
                        progress={getTopicProgress(subject.slug, topic.id)}
                        onToggleBookmark={(item) => void toggleBookmark(item.subjectSlug, item.id)}
                        onToggleComplete={(item) =>
                          void toggleTopicComplete(item.subjectSlug, item.id)
                        }
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Free External Learning Resources */}
      <section aria-labelledby="subject-resources-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <ExternalLink className="h-4 w-4 text-primary" aria-hidden="true" />
          <h2
            id="subject-resources-heading"
            className="font-display text-lg font-bold tracking-[-0.02em] text-foreground"
          >
            Free External Learning Resources
          </h2>
        </div>
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {subject.overviewResources.map((resource) => (
            <ResourceLinkCard key={resource.id} resource={resource} />
          ))}
        </div>
      </section>
    </div>
  );
}
