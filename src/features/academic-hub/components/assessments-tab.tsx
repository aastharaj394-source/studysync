import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Circle,
  ClipboardList,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { isAssessmentDueSoon, isAssessmentOverdue } from "@/features/academic-hub/lib/calculations";
import {
  ASSESSMENT_KINDS,
  ASSESSMENT_STATUSES,
  type AcademicAssessment,
  type AcademicCourse,
  type AssessmentKind,
  type AssessmentStatus,
} from "@/features/academic-hub/types";
import { EmptyState } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const SELECT_CLASS =
  "h-10 rounded-xl border border-input bg-card px-3 text-sm text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer";

const PRIORITY_RANK = { high: 0, medium: 1, low: 2 } as const;
const STATUS_RANK = { pending: 0, in_progress: 1, completed: 2 } as const;

type SortField = "due_date" | "priority" | "status";

interface AssessmentsTabProps {
  assessments: readonly AcademicAssessment[];
  courses: readonly AcademicCourse[];
  onAdd: () => void;
  onEdit: (assessment: AcademicAssessment) => void;
  onDelete: (assessment: AcademicAssessment) => void;
  onToggleComplete: (assessmentId: string) => Promise<void>;
}

export function AssessmentsTab({
  assessments,
  courses,
  onAdd,
  onEdit,
  onDelete,
  onToggleComplete,
}: AssessmentsTabProps) {
  const [query, setQuery] = useState("");
  const [kindFilter, setKindFilter] = useState<AssessmentKind | "all">("all");
  const [statusFilter, setStatusFilter] = useState<AssessmentStatus | "all">("all");
  const [sortBy, setSortBy] = useState<SortField>("due_date");

  const courseMap = useMemo(() => new Map(courses.map((c) => [c.id, c])), [courses]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = assessments.filter((item) => {
      if (kindFilter !== "all" && item.kind !== kindFilter) return false;
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (q) {
        const course = item.course_id ? courseMap.get(item.course_id) : undefined;
        const haystack = [
          item.title,
          item.kind,
          item.notes ?? "",
          course?.code ?? "",
          course?.title ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "priority") {
        return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      }
      if (sortBy === "status") {
        return STATUS_RANK[a.status] - STATUS_RANK[b.status];
      }
      // due_date sort (completed items sink nicely after open ones)
      if (a.status === "completed" && b.status !== "completed") return 1;
      if (b.status === "completed" && a.status !== "completed") return -1;
      const ad = a.due_date ?? "9999-12-31";
      const bd = b.due_date ?? "9999-12-31";
      return ad.localeCompare(bd);
    });
  }, [assessments, query, kindFilter, statusFilter, sortBy, courseMap]);

  if (assessments.length === 0) {
    return (
      <EmptyState
        icon={<ClipboardList className="h-5 w-5" aria-hidden="true" />}
        title="No assignments or exams yet"
        description="Log upcoming homework, lab submissions, quizzes, and exams so you never miss a deadline."
        action={
          <Button onClick={onAdd}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add First Assessment
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Filter & Sort Controls */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="assessments-search"
            name="assessments-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search assignments, exams, or courses..."
            aria-label="Search assessments"
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            id="assessments-kind-filter"
            name="assessments-kind-filter"
            aria-label="Filter by assessment category"
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value as AssessmentKind | "all")}
            className={SELECT_CLASS}
          >
            <option value="all">All categories</option>
            {ASSESSMENT_KINDS.map((kind) => (
              <option key={kind} value={kind}>
                {kind.charAt(0).toUpperCase() + kind.slice(1)}
              </option>
            ))}
          </select>

          <select
            id="assessments-status-filter"
            name="assessments-status-filter"
            aria-label="Filter by assessment status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as AssessmentStatus | "all")}
            className={SELECT_CLASS}
          >
            <option value="all">All status</option>
            {ASSESSMENT_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st === "in_progress" ? "In progress" : st.charAt(0).toUpperCase() + st.slice(1)}
              </option>
            ))}
          </select>

          <select
            id="assessments-sort"
            name="assessments-sort"
            aria-label="Sort assessments"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortField)}
            className={SELECT_CLASS}
          >
            <option value="due_date">Sort: Due date</option>
            <option value="priority">Sort: Priority</option>
            <option value="status">Sort: Status</option>
          </select>

          <Button type="button" size="sm" onClick={onAdd} className="h-10 rounded-xl">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add
          </Button>
        </div>
      </div>

      {/* Results List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="h-5 w-5" aria-hidden="true" />}
          title="No matching assessments"
          description="Try clearing your search or selecting a different category/status filter."
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setQuery("");
                setKindFilter("all");
                setStatusFilter("all");
              }}
            >
              Reset filters
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const isCompleted = item.status === "completed";
            const overdue = isAssessmentOverdue(item);
            const dueSoon = isAssessmentDueSoon(item);
            const course = item.course_id ? courseMap.get(item.course_id) : undefined;

            return (
              <article
                key={item.id}
                className={cn(
                  "flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 transition-colors sm:flex-row sm:items-start sm:justify-between",
                  isCompleted && "bg-muted/30",
                  overdue && "border-destructive/35 bg-destructive-soft/20",
                )}
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <button
                    type="button"
                    onClick={() => void onToggleComplete(item.id)}
                    aria-pressed={isCompleted}
                    aria-label={
                      isCompleted ? `Reopen "${item.title}"` : `Mark "${item.title}" as completed`
                    }
                    className="mt-0.5 shrink-0 rounded-full p-0.5 text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-5 w-5 text-teal" aria-hidden="true" />
                    ) : (
                      <Circle className="h-5 w-5" aria-hidden="true" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="outline" className="capitalize">
                        {item.kind}
                      </Badge>
                      {course && <Badge variant="navy">{course.code}</Badge>}
                      <Badge
                        variant={
                          item.priority === "high"
                            ? "destructive"
                            : item.priority === "medium"
                              ? "lavender"
                              : "secondary"
                        }
                        className="capitalize"
                      >
                        {item.priority}
                      </Badge>
                      {overdue && (
                        <Badge variant="destructive" className="gap-1">
                          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                          Overdue
                        </Badge>
                      )}
                      {dueSoon && !overdue && (
                        <Badge variant="warning" className="gap-1">
                          <CalendarClock className="h-3 w-3" aria-hidden="true" />
                          Due soon
                        </Badge>
                      )}
                      {item.weight_pct != null && (
                        <span className="text-[11.5px] font-medium text-muted-foreground">
                          {item.weight_pct}% weight
                        </span>
                      )}
                    </div>

                    <h3
                      className={cn(
                        "font-display text-[15px] font-semibold text-foreground",
                        isCompleted && "line-through text-muted-foreground",
                      )}
                    >
                      {item.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                        {item.due_date ? `Due ${item.due_date}` : "No due date"}
                      </span>
                      {course && <span>{course.title}</span>}
                    </div>

                    {item.notes && (
                      <p className="pt-0.5 text-xs leading-relaxed text-muted-foreground">
                        {item.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-end gap-1 pl-8 sm:pl-0">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Edit assessment ${item.title}`}
                    onClick={() => onEdit(item)}
                    className="h-8 w-8"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete assessment ${item.title}`}
                    onClick={() => onDelete(item)}
                    className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive-soft/70"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
