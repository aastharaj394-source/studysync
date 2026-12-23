import { useMemo, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  CalendarClock,
  Check,
  ClipboardList,
  GraduationCap,
  HardDrive,
  LayoutDashboard,
  Plus,
  X,
  Calculator,
  CloudCheck,
} from "lucide-react";
import { toast } from "sonner";
import {
  AssessmentDialog,
  ConfirmDeleteDialog,
  CourseDialog,
  SemesterDialog,
} from "@/features/academic-hub/components/academic-dialogs";
import { AcademicHubSkeleton } from "@/features/academic-hub/components/academic-skeleton";
import { AssessmentsTab } from "@/features/academic-hub/components/assessments-tab";
import { CoursesAttendanceTab } from "@/features/academic-hub/components/courses-attendance-tab";
import { GpaCalculatorTab } from "@/features/academic-hub/components/gpa-calculator-tab";
import { useAcademicHub } from "@/features/academic-hub/hooks/use-academic-hub";
import {
  calculateCourseAttendance,
  GRADING_SCALE_OPTIONS,
  isAssessmentOverdue,
} from "@/features/academic-hub/lib/calculations";
import type {
  AcademicAssessment,
  AcademicCourse,
  AcademicSemester,
} from "@/features/academic-hub/types";
import { EmptyState, PageHeader } from "@/components/shared/states";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

type AcademicTabId = "overview" | "courses" | "assessments" | "gpa";

type DeleteTarget =
  | { kind: "semester"; item: AcademicSemester }
  | { kind: "course"; item: AcademicCourse }
  | { kind: "assessment"; item: AcademicAssessment }
  | null;

const TABS: readonly { id: AcademicTabId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "courses", label: "Courses & Attendance", icon: BookOpen },
  { id: "assessments", label: "Assignments & Exams", icon: ClipboardList },
  { id: "gpa", label: "GPA Calculator", icon: Calculator },
];

export function AcademicHubPage() {
  const {
    snapshot,
    activeSemester,
    cgpaSummary,
    overview,
    storageMode,
    loading,
    notice,
    error,
    setGradingScale,
    upsertSemester,
    deleteSemester,
    upsertCourse,
    recordAttendance,
    deleteCourse,
    upsertAssessment,
    toggleAssessmentComplete,
    deleteAssessment,
  } = useAcademicHub();

  const [activeTab, setActiveTab] = useState<AcademicTabId>("overview");

  // Modal state
  const [semesterDialogOpen, setSemesterDialogOpen] = useState(false);
  const [editingSemester, setEditingSemester] = useState<AcademicSemester | null>(null);

  const [courseDialogOpen, setCourseDialogOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<AcademicCourse | null>(null);
  const [courseDefaultSemesterId, setCourseDefaultSemesterId] = useState<string>("");

  const [assessmentDialogOpen, setAssessmentDialogOpen] = useState(false);
  const [editingAssessment, setEditingAssessment] = useState<AcademicAssessment | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);

  const scaleConfig = GRADING_SCALE_OPTIONS[snapshot.grading_scale];

  const activeSemesterSummary = useMemo(() => {
    if (!activeSemester) return null;
    return cgpaSummary.semesterBreakdowns.find((s) => s.semesterId === activeSemester.id) ?? null;
  }, [activeSemester, cgpaSummary.semesterBreakdowns]);

  const atRiskCourses = useMemo(
    () =>
      snapshot.courses
        .map((course) => ({
          course,
          stats: calculateCourseAttendance(
            course.classes_attended,
            course.classes_held,
            course.target_attendance_pct,
          ),
        }))
        .filter((entry) => entry.stats.status === "danger"),
    [snapshot.courses],
  );

  const upcomingAssessments = useMemo(
    () =>
      snapshot.assessments
        .filter((item) => item.status !== "completed")
        .sort((a, b) => (a.due_date ?? "9999-12-31").localeCompare(b.due_date ?? "9999-12-31"))
        .slice(0, 5),
    [snapshot.assessments],
  );

  const nextTermNumber = useMemo(() => {
    const used = new Set(snapshot.semesters.map((s) => s.term_number));
    for (let i = 1; i <= 16; i += 1) {
      if (!used.has(i)) return i;
    }
    return 1;
  }, [snapshot.semesters]);

  function openAddSemester() {
    setEditingSemester(null);
    setSemesterDialogOpen(true);
  }

  function openEditSemester(semester: AcademicSemester) {
    setEditingSemester(semester);
    setSemesterDialogOpen(true);
  }

  function openAddCourse(semesterId?: string) {
    if (snapshot.semesters.length === 0) {
      toast.info("Create a semester first before adding a course.");
      openAddSemester();
      return;
    }
    setEditingCourse(null);
    setCourseDefaultSemesterId(semesterId ?? activeSemester?.id ?? snapshot.semesters[0]!.id);
    setCourseDialogOpen(true);
  }

  function openEditCourse(course: AcademicCourse) {
    setEditingCourse(course);
    setCourseDefaultSemesterId(course.semester_id);
    setCourseDialogOpen(true);
  }

  function openAddAssessment() {
    setEditingAssessment(null);
    setAssessmentDialogOpen(true);
  }

  function openEditAssessment(assessment: AcademicAssessment) {
    setEditingAssessment(assessment);
    setAssessmentDialogOpen(true);
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    if (deleteTarget.kind === "semester") {
      await deleteSemester(deleteTarget.item.id);
      toast.success(`Deleted "${deleteTarget.item.name}"`);
    } else if (deleteTarget.kind === "course") {
      await deleteCourse(deleteTarget.item.id);
      toast.success(`Deleted "${deleteTarget.item.title}"`);
    } else {
      await deleteAssessment(deleteTarget.item.id);
      toast.success(`Deleted "${deleteTarget.item.title}"`);
    }
  }

  if (loading) {
    return <AcademicHubSkeleton />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Academic Hub"
        description="Manage semesters, courses, attendance targets, assignments, exams, and SGPA/CGPA progress in one calm workspace."
        actions={
          <>
            <Button type="button" variant="outline" size="sm" onClick={openAddSemester}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Semester
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => openAddCourse()}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Course
            </Button>
            <Button type="button" size="sm" onClick={openAddAssessment}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Assessment
            </Button>
          </>
        }
      />

      {/* Honest Storage Mode Banner */}
      {error || storageMode === "error" ? (
        <Alert variant="destructive">{error ?? notice}</Alert>
      ) : storageMode === "supabase" ? (
        <div className="inline-flex items-center gap-2 rounded-full border border-teal/20 bg-teal-soft/75 px-3 py-1 text-xs font-medium text-teal-foreground">
          <CloudCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Synced with your StudySync account</span>
        </div>
      ) : (
        <div className="flex items-start gap-2.5 rounded-xl border border-border bg-muted/55 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
          <HardDrive className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span>
            {notice ??
              "Academic Hub data is saved locally in this browser until the Supabase Phase 4 Academic Hub migration is approved and applied."}
          </span>
        </div>
      )}

      {/* Attendance Risk Warning */}
      {atRiskCourses.length > 0 && (
        <Alert variant="warning">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-medium sm:text-sm">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              {atRiskCourses.length} course{atRiskCourses.length === 1 ? "" : "s"} below minimum
              attendance target. Log classes and check recovery guidance.
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setActiveTab("courses")}
              className="shrink-0 bg-card"
            >
              Review attendance
            </Button>
          </div>
        </Alert>
      )}

      {/* Overview KPI Bento */}
      <section
        aria-label="Academic overview statistics"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <Card className="studysync-card-surface">
          <CardContent className="space-y-2 p-5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Current SGPA</span>
              <GraduationCap className="h-4 w-4 text-primary" aria-hidden="true" />
            </div>
            <p className="font-mono text-3xl font-bold tabular-nums text-foreground">
              {activeSemesterSummary?.sgpa != null ? activeSemesterSummary.sgpa.toFixed(2) : "—"}
            </p>
            <p className="text-xs text-muted-foreground">
              {activeSemester ? activeSemester.name : "No active semester"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-2 p-5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Cumulative CGPA</span>
              <Calculator className="h-4 w-4 text-lavender" aria-hidden="true" />
            </div>
            <p className="font-mono text-3xl font-bold tabular-nums text-foreground">
              {cgpaSummary.cgpa != null ? cgpaSummary.cgpa.toFixed(2) : "—"}
            </p>
            <p className="text-xs text-muted-foreground">
              {scaleConfig.label} · {overview.semesterCount} sem
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-2.5 p-5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Overall Attendance</span>
              {atRiskCourses.length > 0 ? (
                <Badge variant="destructive">{atRiskCourses.length} low</Badge>
              ) : (
                <Badge variant="teal">{overview.courseCount} courses</Badge>
              )}
            </div>
            <p className="font-mono text-3xl font-bold tabular-nums text-foreground">
              {overview.overallAttendancePct != null ? `${overview.overallAttendancePct}%` : "—"}
            </p>
            <Progress
              value={overview.overallAttendancePct ?? 0}
              variant={atRiskCourses.length > 0 ? "lavender" : "teal"}
              indicatorClassName={atRiskCourses.length > 0 ? "bg-destructive" : undefined}
              label="Overall attendance percentage"
            />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-2 p-5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Upcoming Tasks</span>
              <CalendarClock className="h-4 w-4 text-teal" aria-hidden="true" />
            </div>
            <p className="font-mono text-3xl font-bold tabular-nums text-foreground">
              {overview.pendingAssessments}
            </p>
            <p className="text-xs text-muted-foreground">
              {overview.overdueAssessments > 0
                ? `${overview.overdueAssessments} overdue · ${overview.dueSoonAssessments} due soon`
                : `${overview.dueSoonAssessments} due within 7 days`}
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Accessible Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Academic Hub sections"
        className="flex flex-wrap gap-1.5 rounded-2xl border border-border bg-card p-1.5"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                selected
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div role="tabpanel">
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Quick Course Attendance */}
            <Card className="lg:col-span-7">
              <CardHeader className="flex flex-row items-start justify-between gap-2">
                <div>
                  <CardTitle>Course Attendance Snapshot</CardTitle>
                  <CardDescription>
                    Log today&apos;s classes directly from your overview
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setActiveTab("courses")}
                  className="text-xs text-primary"
                >
                  Manage all
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {snapshot.courses.length === 0 ? (
                  <EmptyState
                    icon={<BookOpen className="h-5 w-5" aria-hidden="true" />}
                    title="Set up your first semester & course"
                    description="Add a semester and your enrolled courses to unlock live attendance tracking, safe skips, and SGPA calculations."
                    action={
                      <Button size="sm" onClick={openAddSemester}>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Add Semester
                      </Button>
                    }
                    className="py-8"
                  />
                ) : (
                  snapshot.courses.slice(0, 5).map((course) => {
                    const stats = calculateCourseAttendance(
                      course.classes_attended,
                      course.classes_held,
                      course.target_attendance_pct,
                    );
                    return (
                      <div
                        key={course.id}
                        className="flex flex-col gap-3 rounded-xl border border-border bg-muted/25 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-primary">
                              {course.code}
                            </span>
                            <span className="truncate text-sm font-semibold text-foreground">
                              {course.title}
                            </span>
                            <Badge
                              variant={
                                stats.status === "danger"
                                  ? "destructive"
                                  : stats.status === "warning"
                                    ? "warning"
                                    : stats.status === "safe"
                                      ? "teal"
                                      : "secondary"
                              }
                            >
                              {stats.percentage != null ? `${stats.percentage}%` : "No logs"}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {stats.status === "danger"
                              ? `Attend next ${stats.classesNeededForTarget} class${stats.classesNeededForTarget === 1 ? "" : "es"} to hit ${stats.targetPct}%`
                              : stats.status === "safe" || stats.status === "warning"
                                ? stats.safeSkipsAllowed > 0
                                  ? `Safe to miss ${stats.safeSkipsAllowed}`
                                  : `Right at ${stats.targetPct}% minimum`
                                : "Record your first lecture"}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            aria-label={`Quick mark present for ${course.title}`}
                            onClick={() => {
                              void recordAttendance(course.id, true);
                              toast.success(`Marked Present for ${course.code}`);
                            }}
                            className="h-8 gap-1 px-2.5 text-xs"
                          >
                            <Check className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
                            Present
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            aria-label={`Quick mark absent for ${course.title}`}
                            onClick={() => {
                              void recordAttendance(course.id, false);
                              toast.info(`Marked Absent for ${course.code}`);
                            }}
                            className="h-8 gap-1 px-2.5 text-xs"
                          >
                            <X className="h-3.5 w-3.5 text-destructive" aria-hidden="true" />
                            Absent
                          </Button>
                        </div>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>

            {/* Upcoming Assignments & Exams */}
            <Card className="lg:col-span-5">
              <CardHeader className="flex flex-row items-start justify-between gap-2">
                <div>
                  <CardTitle>Upcoming Deadlines</CardTitle>
                  <CardDescription>Next pending assignments &amp; exams</CardDescription>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setActiveTab("assessments")}
                  className="text-xs text-primary"
                >
                  View all
                </Button>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {upcomingAssessments.length === 0 ? (
                  <EmptyState
                    icon={<ClipboardList className="h-5 w-5" aria-hidden="true" />}
                    title="No pending deadlines"
                    description="You are all caught up. Add upcoming quizzes, assignments, or exams anytime."
                    action={
                      <Button size="sm" variant="outline" onClick={openAddAssessment}>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Add Assessment
                      </Button>
                    }
                    className="py-8"
                  />
                ) : (
                  upcomingAssessments.map((item) => {
                    const overdue = isAssessmentOverdue(item);
                    const course = snapshot.courses.find((c) => c.id === item.course_id);
                    return (
                      <div
                        key={item.id}
                        className={cn(
                          "flex items-start justify-between gap-3 rounded-xl border border-border bg-muted/25 p-3",
                          overdue && "border-destructive/30 bg-destructive-soft/25",
                        )}
                      >
                        <div className="min-w-0 space-y-1">
                          <p className="truncate text-sm font-medium text-foreground">
                            {item.title}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {course ? `${course.code} · ` : ""}
                            {item.due_date ? `Due ${item.due_date}` : "No due date"}
                          </p>
                        </div>
                        <Badge variant={overdue ? "destructive" : "outline"} className="capitalize">
                          {overdue ? "Overdue" : item.kind}
                        </Badge>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "courses" && (
          <CoursesAttendanceTab
            semesters={snapshot.semesters}
            courses={snapshot.courses}
            onAddSemester={openAddSemester}
            onEditSemester={openEditSemester}
            onDeleteSemester={(item) => setDeleteTarget({ kind: "semester", item })}
            onAddCourse={openAddCourse}
            onEditCourse={openEditCourse}
            onDeleteCourse={(item) => setDeleteTarget({ kind: "course", item })}
            onRecordAttendance={async (courseId, present) => {
              await recordAttendance(courseId, present);
              toast.success(
                present ? "Attendance recorded: Present" : "Attendance recorded: Absent",
              );
            }}
          />
        )}

        {activeTab === "assessments" && (
          <AssessmentsTab
            assessments={snapshot.assessments}
            courses={snapshot.courses}
            onAdd={openAddAssessment}
            onEdit={openEditAssessment}
            onDelete={(item) => setDeleteTarget({ kind: "assessment", item })}
            onToggleComplete={toggleAssessmentComplete}
          />
        )}

        {activeTab === "gpa" && (
          <GpaCalculatorTab
            semesters={snapshot.semesters}
            courses={snapshot.courses}
            cgpaSummary={cgpaSummary}
            gradingScale={snapshot.grading_scale}
            onChangeGradingScale={setGradingScale}
            onEditSemester={openEditSemester}
            onQuickGradeChange={upsertCourse}
            onAddSemester={openAddSemester}
          />
        )}
      </div>

      {/* Accessible Dialogs */}
      <SemesterDialog
        open={semesterDialogOpen}
        onOpenChange={setSemesterDialogOpen}
        editing={editingSemester}
        defaultTermNumber={nextTermNumber}
        maxScalePoints={scaleConfig.maxPoints}
        onSave={async (input) => {
          await upsertSemester(input);
          toast.success(input.id ? "Semester updated" : "Semester added");
        }}
      />

      <CourseDialog
        open={courseDialogOpen}
        onOpenChange={setCourseDialogOpen}
        semesters={snapshot.semesters}
        defaultSemesterId={courseDefaultSemesterId}
        editing={editingCourse}
        gradingScale={snapshot.grading_scale}
        onSave={async (input) => {
          await upsertCourse(input);
          toast.success(input.id ? "Course updated" : "Course added");
        }}
      />

      <AssessmentDialog
        open={assessmentDialogOpen}
        onOpenChange={setAssessmentDialogOpen}
        semesters={snapshot.semesters}
        courses={snapshot.courses}
        editing={editingAssessment}
        onSave={async (input) => {
          await upsertAssessment(input);
          toast.success(input.id ? "Assessment updated" : "Assessment added");
        }}
      />

      <ConfirmDeleteDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={
          deleteTarget?.kind === "semester"
            ? `Delete "${deleteTarget.item.name}"?`
            : deleteTarget?.kind === "course"
              ? `Delete "${deleteTarget.item.title}"?`
              : `Delete "${deleteTarget?.item.title ?? "item"}"?`
        }
        description={
          deleteTarget?.kind === "semester"
            ? "Deleting this semester will also remove all courses inside it and unlink any connected assessments."
            : deleteTarget?.kind === "course"
              ? "Deleting this course will remove its attendance history and unlink it from assessments."
              : "This assignment or exam will be permanently removed from your Academic Hub."
        }
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
