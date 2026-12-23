import { useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { calculateCourseAttendance } from "@/features/academic-hub/lib/calculations";
import type {
  AcademicAccent,
  AcademicCourse,
  AcademicSemester,
} from "@/features/academic-hub/types";
import { EmptyState } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

const ACCENT_BADGE: Record<AcademicAccent, "default" | "lavender" | "teal" | "navy"> = {
  royal: "default",
  lavender: "lavender",
  teal: "teal",
  navy: "navy",
};

interface CoursesAttendanceTabProps {
  semesters: readonly AcademicSemester[];
  courses: readonly AcademicCourse[];
  onAddSemester: () => void;
  onEditSemester: (semester: AcademicSemester) => void;
  onDeleteSemester: (semester: AcademicSemester) => void;
  onAddCourse: (semesterId?: string) => void;
  onEditCourse: (course: AcademicCourse) => void;
  onDeleteCourse: (course: AcademicCourse) => void;
  onRecordAttendance: (courseId: string, present: boolean) => Promise<void>;
}

export function CoursesAttendanceTab({
  semesters,
  courses,
  onAddSemester,
  onEditSemester,
  onDeleteSemester,
  onAddCourse,
  onEditCourse,
  onDeleteCourse,
  onRecordAttendance,
}: CoursesAttendanceTabProps) {
  const [selectedSemesterId, setSelectedSemesterId] = useState<string>("all");

  if (semesters.length === 0) {
    return (
      <EmptyState
        icon={<BookOpen className="h-5 w-5" aria-hidden="true" />}
        title="No semesters added yet"
        description="Start by creating your current semester, then add courses to track attendance, credits, and grades."
        action={
          <Button onClick={onAddSemester}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add First Semester
          </Button>
        }
      />
    );
  }

  const activeFilterId =
    selectedSemesterId !== "all" && semesters.some((s) => s.id === selectedSemesterId)
      ? selectedSemesterId
      : "all";

  const visibleSemesters =
    activeFilterId === "all" ? semesters : semesters.filter((s) => s.id === activeFilterId);

  return (
    <div className="space-y-6">
      {/* Semester Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={activeFilterId === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedSemesterId("all")}
          >
            All Semesters ({semesters.length})
          </Button>
          {semesters.map((sem) => (
            <Button
              key={sem.id}
              type="button"
              variant={activeFilterId === sem.id ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedSemesterId(sem.id)}
            >
              {sem.name}
              {sem.is_current && (
                <span className="ml-1 inline-block h-1.5 w-1.5 rounded-full bg-teal" />
              )}
            </Button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onAddSemester}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Semester
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => onAddCourse(activeFilterId === "all" ? undefined : activeFilterId)}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Course
          </Button>
        </div>
      </div>

      {/* Semester Sections */}
      <div className="space-y-6">
        {visibleSemesters.map((semester) => {
          const semCourses = courses.filter((c) => c.semester_id === semester.id);
          const totalCredits = semCourses.reduce((sum, c) => sum + c.credits, 0);

          return (
            <section
              key={semester.id}
              aria-labelledby={`semester-heading-${semester.id}`}
              className="space-y-3.5 rounded-2xl border border-border bg-card/65 p-4 sm:p-5"
            >
              <div className="flex flex-col gap-3 border-b border-border/75 pb-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      id={`semester-heading-${semester.id}`}
                      className="font-display text-lg font-bold text-foreground"
                    >
                      {semester.name}
                    </h2>
                    <Badge variant="outline">Term {semester.term_number}</Badge>
                    {semester.is_current && <Badge variant="teal">Current</Badge>}
                    {semester.sgpa_override != null && (
                      <Badge variant="lavender">Override: {semester.sgpa_override}</Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {semCourses.length} course{semCourses.length === 1 ? "" : "s"} · {totalCredits}{" "}
                    credits
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onAddCourse(semester.id)}
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Course
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Edit semester ${semester.name}`}
                    onClick={() => onEditSemester(semester)}
                    className="h-8 w-8"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete semester ${semester.name}`}
                    onClick={() => onDeleteSemester(semester)}
                    className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive-soft/70"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </div>

              {semCourses.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border-strong bg-muted/25 px-4 py-7 text-center">
                  <p className="text-sm font-medium text-foreground">
                    No courses in {semester.name}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Add a course to track attendance, safe skips, and grade points.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={() => onAddCourse(semester.id)}
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add Course
                  </Button>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {semCourses.map((course) => {
                    const attendance = calculateCourseAttendance(
                      course.classes_attended,
                      course.classes_held,
                      course.target_attendance_pct,
                    );
                    const pctValue = attendance.percentage ?? 0;

                    return (
                      <Card key={course.id} className="overflow-hidden">
                        <CardContent className="space-y-4 p-5">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 space-y-1.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <Badge variant={ACCENT_BADGE[course.accent]}>{course.code}</Badge>
                                <Badge variant="outline">{course.credits} cr</Badge>
                                {course.letter_grade && (
                                  <Badge variant="secondary">
                                    Grade: {course.letter_grade}
                                    {course.grade_point != null ? ` (${course.grade_point})` : ""}
                                  </Badge>
                                )}
                              </div>
                              <h3 className="font-display text-base font-bold leading-snug text-foreground">
                                {course.title}
                              </h3>
                              {course.instructor && (
                                <p className="text-xs text-muted-foreground">{course.instructor}</p>
                              )}
                            </div>

                            <div className="flex shrink-0 items-center gap-1">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Edit ${course.title}`}
                                onClick={() => onEditCourse(course)}
                                className="h-8 w-8"
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={`Delete ${course.title}`}
                                onClick={() => onDeleteCourse(course)}
                                className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive-soft/70"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </Button>
                            </div>
                          </div>

                          {/* Attendance Meter */}
                          <div className="space-y-2 rounded-xl border border-border/80 bg-muted/30 p-3.5">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-medium text-muted-foreground">
                                Attendance ({course.classes_attended}/{course.classes_held} · Min{" "}
                                {course.target_attendance_pct}%)
                              </span>
                              <span
                                className={cn(
                                  "font-mono font-bold tabular-nums",
                                  attendance.status === "danger"
                                    ? "text-destructive"
                                    : attendance.status === "warning"
                                      ? "text-warning"
                                      : attendance.status === "safe"
                                        ? "text-teal-foreground"
                                        : "text-muted-foreground",
                                )}
                              >
                                {attendance.percentage != null ? `${attendance.percentage}%` : "—"}
                              </span>
                            </div>

                            <Progress
                              value={pctValue}
                              variant={
                                attendance.status === "danger"
                                  ? "lavender"
                                  : attendance.status === "safe"
                                    ? "teal"
                                    : "royal"
                              }
                              indicatorClassName={
                                attendance.status === "danger"
                                  ? "bg-destructive"
                                  : attendance.status === "warning"
                                    ? "bg-warning"
                                    : undefined
                              }
                              label={`${course.title} attendance`}
                            />

                            {/* Safe-Skip / Recovery Guidance */}
                            <div className="flex items-center gap-1.5 text-xs">
                              {attendance.status === "no_data" && (
                                <span className="text-muted-foreground">
                                  Log your first class below to start tracking.
                                </span>
                              )}
                              {attendance.status === "danger" && (
                                <span className="inline-flex items-center gap-1 font-medium text-destructive">
                                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                                  Attend next <strong>
                                    {attendance.classesNeededForTarget}
                                  </strong>{" "}
                                  class
                                  {attendance.classesNeededForTarget === 1 ? "" : "es"} to reach{" "}
                                  {attendance.targetPct}%.
                                </span>
                              )}
                              {(attendance.status === "safe" ||
                                attendance.status === "warning") && (
                                <span className="inline-flex items-center gap-1 font-medium text-teal-foreground">
                                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                                  {attendance.safeSkipsAllowed > 0
                                    ? `On track · safe to miss ${attendance.safeSkipsAllowed} class${attendance.safeSkipsAllowed === 1 ? "" : "es"}.`
                                    : `Right at the ${attendance.targetPct}% threshold — don't miss the next class.`}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Quick Present / Absent Controls */}
                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => void onRecordAttendance(course.id, true)}
                              aria-label={`Mark present for ${course.title}`}
                              className="flex-1 border-teal/30 hover:bg-teal-soft/60 hover:text-teal-foreground"
                            >
                              <Check className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
                              Present
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => void onRecordAttendance(course.id, false)}
                              aria-label={`Mark absent for ${course.title}`}
                              className="flex-1 border-destructive/25 hover:bg-destructive-soft/65 hover:text-destructive"
                            >
                              <X className="h-3.5 w-3.5 text-destructive" aria-hidden="true" />
                              Absent
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
