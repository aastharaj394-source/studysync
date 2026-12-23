import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Bookmark, BookOpen, CheckCircle2, Clock, History, Search } from "lucide-react";
import { MaterialsFilterBar } from "@/features/study-materials/components/materials-filter-bar";
import { StorageModeBanner } from "@/features/study-materials/components/storage-mode-banner";
import { SubjectCard } from "@/features/study-materials/components/subject-card";
import {
  DIFFICULTY_BADGE_VARIANT,
  flattenSubjectTopics,
  stripInlineBackticks,
} from "@/features/study-materials/components/subject-visuals";
import { TopicRowCard } from "@/features/study-materials/components/topic-row-card";
import { loadAllAvailableSubjects, SUBJECT_META_REGISTRY } from "@/features/study-materials/data";
import { useMaterialsFilter } from "@/features/study-materials/hooks/use-materials-filter";
import { useStudyProgress } from "@/features/study-materials/hooks/use-study-progress";
import type { StudyTopic } from "@/features/study-materials/types";
import { EmptyState, ErrorState, PageHeader } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

const DEFAULT_VISIBLE_TOPICS = 6;
const STARTER_TOPIC_IDS = new Set(["dsa-big-o", "os-intro-kernel", "c-basics-compilation"]);

export function StudyMaterialsHomePage() {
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

  const [allTopics, setAllTopics] = useState<StudyTopic[]>([]);
  const [topicsLoading, setTopicsLoading] = useState(true);
  const [topicsError, setTopicsError] = useState<string | null>(null);
  const [showAllTopics, setShowAllTopics] = useState(false);

  useEffect(() => {
    let active = true;
    void loadAllAvailableSubjects()
      .then((subjects) => {
        if (!active) return;
        setAllTopics(subjects.flatMap((subject) => flattenSubjectTopics(subject)));
        setTopicsError(null);
        setTopicsLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setTopicsError(
          err instanceof Error ? err.message : "Could not load study materials catalog.",
        );
        setTopicsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const {
    filters,
    filteredTopics,
    hasActiveFilters,
    setQuery,
    setSubjectSlug,
    setDifficulty,
    setStatus,
    toggleBookmarkedOnly,
    resetFilters,
  } = useMaterialsFilter(allTopics, progressMap, "all");

  const totalCurriculumTopics = useMemo(
    () => SUBJECT_META_REGISTRY.reduce((sum, meta) => sum + meta.topicCount, 0),
    [],
  );

  const overallStats = useMemo(() => {
    let completed = 0;
    let bookmarked = 0;
    for (const meta of SUBJECT_META_REGISTRY) {
      const summary = getSubjectSummary(meta.slug, meta.topicCount);
      completed += summary.completedCount;
      bookmarked += summary.bookmarkedCount;
    }
    const percent =
      totalCurriculumTopics > 0 ? Math.round((completed / totalCurriculumTopics) * 100) : 0;
    return { completed, bookmarked, percent };
  }, [getSubjectSummary, totalCurriculumTopics]);

  const recentTopics = useMemo(() => {
    if (allTopics.length === 0) return [];
    const viewed = allTopics
      .map((topic) => ({
        topic,
        record: progressMap[topic.id],
      }))
      .filter((entry): entry is { topic: StudyTopic; record: NonNullable<typeof entry.record> } =>
        Boolean(entry.record?.last_viewed_at),
      )
      .sort((a, b) => (b.record.last_viewed_at ?? "").localeCompare(a.record.last_viewed_at ?? ""))
      .slice(0, 3);

    return viewed;
  }, [allTopics, progressMap]);

  const starterTopics = useMemo(
    () => allTopics.filter((topic) => STARTER_TOPIC_IDS.has(topic.id)),
    [allTopics],
  );

  const displayedTopics =
    hasActiveFilters || showAllTopics
      ? filteredTopics
      : filteredTopics.slice(0, DEFAULT_VISIBLE_TOPICS);

  const canToggleMore = !hasActiveFilters && filteredTopics.length > DEFAULT_VISIBLE_TOPICS;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Study Materials"
        description="Free, beginner-friendly notes and curated learning resources across five core computer science subjects."
        actions={
          <div className="flex items-center gap-2">
            <Badge variant="teal">100% Free Resources</Badge>
            <Badge variant="outline">{totalCurriculumTopics} Topics</Badge>
          </div>
        }
      />

      <StorageModeBanner mode={storageMode} notice={progressError ?? notice} />

      {/* Overall Progress Summary */}
      <section aria-label="Overall study materials progress" className="grid gap-4 md:grid-cols-3">
        <Card className="studysync-card-surface">
          <CardContent className="space-y-3 p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-muted-foreground">Overall Progress</p>
              <CheckCircle2 className="h-4 w-4 text-teal" aria-hidden="true" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-2xl font-bold tabular-nums text-foreground">
                {overallStats.percent}%
              </span>
              <span className="text-xs text-muted-foreground">
                {overallStats.completed} of {totalCurriculumTopics} completed
              </span>
            </div>
            <Progress
              value={overallStats.percent}
              variant="teal"
              label="Overall curriculum completion"
            />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex h-full flex-col justify-between gap-2 p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-muted-foreground">Core Subjects</p>
              <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
            </div>
            <div>
              <p className="font-mono text-2xl font-bold tabular-nums text-foreground">
                {SUBJECT_META_REGISTRY.length}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">DSA · OOPD · OS · C · C++</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex h-full flex-col justify-between gap-2 p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-muted-foreground">Saved Bookmarks</p>
              <Bookmark className="h-4 w-4 text-lavender" aria-hidden="true" />
            </div>
            <div className="flex items-end justify-between gap-2">
              <div>
                <p className="font-mono text-2xl font-bold tabular-nums text-foreground">
                  {overallStats.bookmarked}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">Quick revision list</p>
              </div>
              {overallStats.bookmarked > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    if (!filters.bookmarkedOnly) toggleBookmarkedOnly();
                    document
                      .getElementById("browse-all-topics")
                      ?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className="h-7 rounded-lg px-2 text-xs text-primary hover:bg-primary/10"
                >
                  View saved
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Five Core Subject Cards */}
      <section aria-labelledby="subjects-heading" className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2
              id="subjects-heading"
              className="font-display text-lg font-bold tracking-[-0.02em] text-foreground"
            >
              Core Subjects
            </h2>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Choose a subject to explore its four structured units and curated free links.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {SUBJECT_META_REGISTRY.map((subject) => (
            <SubjectCard
              key={subject.slug}
              subject={subject}
              summary={getSubjectSummary(subject.slug, subject.topicCount)}
            />
          ))}
        </div>
      </section>

      {/* Continue Learning / Recently Viewed */}
      <section aria-labelledby="continue-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-primary" aria-hidden="true" />
          <h2
            id="continue-heading"
            className="font-display text-lg font-bold tracking-[-0.02em] text-foreground"
          >
            {recentTopics.length > 0 ? "Continue Learning" : "Recommended Starting Points"}
          </h2>
        </div>

        {recentTopics.length > 0 ? (
          <div className="grid gap-3 md:grid-cols-3">
            {recentTopics.map(({ topic, record }) => (
              <Link
                key={topic.id}
                to={`/resources/${topic.subjectSlug}/${topic.slug}`}
                className="group flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-4 transition-all hover:border-primary/40 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="navy" className="uppercase">
                      {topic.subjectSlug}
                    </Badge>
                    <Badge variant={record.status === "completed" ? "teal" : "default"}>
                      {record.status === "completed" ? "Completed" : "In progress"}
                    </Badge>
                  </div>
                  <h3 className="font-display text-sm font-semibold leading-snug text-foreground group-hover:text-primary transition-colors">
                    {topic.title}
                  </h3>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {topic.estimatedMinutes} min
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-primary">
                    Open
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-3">
            {starterTopics.map((topic) => (
              <Link
                key={topic.id}
                to={`/resources/${topic.subjectSlug}/${topic.slug}`}
                className="group flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-4 transition-all hover:border-primary/40 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="navy" className="uppercase">
                      {topic.subjectSlug}
                    </Badge>
                    <Badge variant={DIFFICULTY_BADGE_VARIANT[topic.difficulty]}>
                      {topic.difficulty}
                    </Badge>
                  </div>
                  <h3 className="font-display text-sm font-semibold leading-snug text-foreground group-hover:text-primary transition-colors">
                    {topic.title}
                  </h3>
                  <p className="line-clamp-2 text-xs text-muted-foreground">
                    {stripInlineBackticks(topic.summary)}
                  </p>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {topic.estimatedMinutes} min
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-primary">
                    Start here
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Global Search & Filters */}
      <section id="browse-all-topics" aria-labelledby="browse-heading" className="space-y-4">
        <div>
          <h2
            id="browse-heading"
            className="font-display text-lg font-bold tracking-[-0.02em] text-foreground"
          >
            Browse &amp; Filter Topics
          </h2>
          <p className="text-xs text-muted-foreground sm:text-sm">
            Search across all five subjects by concept, difficulty, completion status, or saved
            bookmarks.
          </p>
        </div>

        <MaterialsFilterBar
          filters={filters}
          hasActiveFilters={hasActiveFilters}
          resultCount={filteredTopics.length}
          totalCount={allTopics.length || totalCurriculumTopics}
          subjects={SUBJECT_META_REGISTRY}
          onQueryChange={setQuery}
          onSubjectChange={setSubjectSlug}
          onDifficultyChange={setDifficulty}
          onStatusChange={setStatus}
          onToggleBookmarkedOnly={toggleBookmarkedOnly}
          onReset={resetFilters}
        />

        {topicsError ? (
          <ErrorState title="Could not load topics" message={topicsError} />
        ) : topicsLoading ? (
          <div className="space-y-3 animate-pulse" aria-busy="true">
            {[1, 2, 3].map((idx) => (
              <div key={idx} className="h-24 rounded-2xl border border-border bg-muted/50" />
            ))}
          </div>
        ) : displayedTopics.length === 0 ? (
          <EmptyState
            icon={<Search className="h-5 w-5" aria-hidden="true" />}
            title="No matching topics found"
            description="Try a simpler keyword, switch difficulty to All levels, or clear your active filters."
            action={
              <Button variant="outline" size="sm" onClick={resetFilters}>
                Clear all filters
              </Button>
            }
          />
        ) : (
          <div className="space-y-3">
            {displayedTopics.map((topic) => (
              <TopicRowCard
                key={topic.id}
                topic={topic}
                progress={getTopicProgress(topic.subjectSlug, topic.id)}
                showSubjectBadge
                onToggleBookmark={(item) => void toggleBookmark(item.subjectSlug, item.id)}
                onToggleComplete={(item) => void toggleTopicComplete(item.subjectSlug, item.id)}
              />
            ))}

            {canToggleMore && (
              <div className="flex justify-center pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowAllTopics((prev) => !prev)}
                >
                  {showAllTopics ? `Show fewer topics` : `Show all ${filteredTopics.length} topics`}
                </Button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
