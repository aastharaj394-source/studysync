import { Bookmark, RotateCcw, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DIFFICULTY_LEVELS,
  TOPIC_STATUSES,
  type DifficultyLevel,
  type StudyMaterialsFilterState,
  type SubjectMeta,
  type SubjectSlug,
  type TopicStatus,
} from "@/features/study-materials/types";
import { cn } from "@/lib/utils";

interface MaterialsFilterBarProps {
  filters: StudyMaterialsFilterState;
  hasActiveFilters: boolean;
  resultCount: number;
  totalCount: number;
  subjects?: readonly SubjectMeta[];
  onQueryChange: (value: string) => void;
  onSubjectChange?: (value: SubjectSlug | "all") => void;
  onDifficultyChange: (value: DifficultyLevel | "all") => void;
  onStatusChange: (value: TopicStatus | "all") => void;
  onToggleBookmarkedOnly: () => void;
  onReset: () => void;
}

const SELECT_CLASS =
  "h-10 rounded-xl border border-input bg-card px-3 text-sm text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background cursor-pointer";

export function MaterialsFilterBar({
  filters,
  hasActiveFilters,
  resultCount,
  totalCount,
  subjects,
  onQueryChange,
  onSubjectChange,
  onDifficultyChange,
  onStatusChange,
  onToggleBookmarkedOnly,
  onReset,
}: MaterialsFilterBarProps) {
  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="study-materials-search"
            name="study-materials-search"
            type="search"
            value={filters.query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search topics, concepts, or tags (e.g. pointers, Big-O, deadlock)..."
            aria-label="Search study materials"
            className="pl-9 pr-9"
          />
          {filters.query && (
            <button
              type="button"
              onClick={() => onQueryChange("")}
              aria-label="Clear search query"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {subjects && onSubjectChange && (
            <select
              id="study-materials-subject-filter"
              name="study-materials-subject-filter"
              aria-label="Filter by subject"
              value={filters.subjectSlug}
              onChange={(event) => onSubjectChange(event.target.value as SubjectSlug | "all")}
              className={SELECT_CLASS}
            >
              <option value="all">All subjects</option>
              {subjects.map((subject) => (
                <option key={subject.slug} value={subject.slug}>
                  {subject.code} — {subject.shortTitle}
                </option>
              ))}
            </select>
          )}

          <select
            id="study-materials-difficulty-filter"
            name="study-materials-difficulty-filter"
            aria-label="Filter by difficulty"
            value={filters.difficulty}
            onChange={(event) => onDifficultyChange(event.target.value as DifficultyLevel | "all")}
            className={SELECT_CLASS}
          >
            <option value="all">All levels</option>
            {DIFFICULTY_LEVELS.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>

          <select
            id="study-materials-status-filter"
            name="study-materials-status-filter"
            aria-label="Filter by completion status"
            value={filters.status}
            onChange={(event) => onStatusChange(event.target.value as TopicStatus | "all")}
            className={SELECT_CLASS}
          >
            <option value="all">All status</option>
            {TOPIC_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status === "not_started"
                  ? "Not started"
                  : status === "in_progress"
                    ? "In progress"
                    : "Completed"}
              </option>
            ))}
          </select>

          <Button
            type="button"
            variant={filters.bookmarkedOnly ? "default" : "outline"}
            size="sm"
            onClick={onToggleBookmarkedOnly}
            aria-pressed={filters.bookmarkedOnly}
            className="h-10 rounded-xl px-3.5"
          >
            <Bookmark
              className={cn("h-4 w-4", filters.bookmarkedOnly && "fill-current")}
              aria-hidden="true"
            />
            Bookmarked
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          Showing <strong className="font-semibold text-foreground">{resultCount}</strong> of{" "}
          <strong className="font-semibold text-foreground">{totalCount}</strong> topics
        </span>
        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="h-7 gap-1.5 rounded-lg px-2 text-xs text-primary hover:bg-primary/10"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Clear filters
          </Button>
        )}
      </div>
    </div>
  );
}
