import { Calculator, GraduationCap, Pencil, TrendingUp } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { GRADING_SCALE_OPTIONS } from "@/features/academic-hub/lib/calculations";
import type {
  AcademicCourse,
  AcademicSemester,
  CumulativeGpaSummary,
  GradingScaleId,
  NewCourseInput,
} from "@/features/academic-hub/types";
import { EmptyState } from "@/components/shared/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTheme } from "@/hooks/use-theme";

interface GpaCalculatorTabProps {
  semesters: readonly AcademicSemester[];
  courses: readonly AcademicCourse[];
  cgpaSummary: CumulativeGpaSummary;
  gradingScale: GradingScaleId;
  onChangeGradingScale: (scale: GradingScaleId) => void;
  onEditSemester: (semester: AcademicSemester) => void;
  onQuickGradeChange: (input: NewCourseInput & { id: string }) => Promise<void>;
  onAddSemester: () => void;
}

export function GpaCalculatorTab({
  semesters,
  courses,
  cgpaSummary,
  gradingScale,
  onChangeGradingScale,
  onEditSemester,
  onQuickGradeChange,
  onAddSemester,
}: GpaCalculatorTabProps) {
  const { resolvedTheme } = useTheme();
  const scaleConfig = GRADING_SCALE_OPTIONS[gradingScale];

  const chartData = cgpaSummary.semesterBreakdowns
    .filter((item) => item.sgpa !== null)
    .map((item) => ({
      name: `Sem ${item.termNumber}`,
      sgpa: item.sgpa,
      credits: item.gradedCredits || item.totalCredits,
    }));

  const chartColors =
    resolvedTheme === "dark"
      ? {
          grid: "#382C59",
          tick: "#CFC2AF",
          stroke: "#6ED9A5",
          tooltipBg: "#241C3F",
          tooltipBorder: "#53407F",
          tooltipText: "#FFF5DB",
        }
      : {
          grid: "#EEDFB8",
          tick: "#5C4E4A",
          stroke: "#28654A",
          tooltipBg: "#FFFDF6",
          tooltipBorder: "#C9B07A",
          tooltipText: "#25216B",
        };

  if (semesters.length === 0) {
    return (
      <EmptyState
        icon={<Calculator className="h-5 w-5" aria-hidden="true" />}
        title="Add a semester to calculate SGPA & CGPA"
        description="Once you add semesters and graded courses, your weighted SGPA, CGPA, and trend chart update automatically."
        action={<Button onClick={onAddSemester}>Add First Semester</Button>}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Scale Switcher & CGPA Banner */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-5 studysync-card-surface">
          <CardContent className="flex h-full flex-col justify-between gap-5 p-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-soft text-teal-foreground">
                  <GraduationCap className="h-5 w-5" aria-hidden="true" />
                </span>
                <div
                  role="group"
                  aria-label="Grading scale selector"
                  className="inline-flex rounded-xl border border-border bg-muted/50 p-1"
                >
                  {(["10-point", "4-point"] as const).map((scaleId) => (
                    <button
                      key={scaleId}
                      type="button"
                      aria-pressed={gradingScale === scaleId}
                      onClick={() => onChangeGradingScale(scaleId)}
                      className={
                        gradingScale === scaleId
                          ? "rounded-lg bg-card px-2.5 py-1 text-xs font-semibold text-foreground shadow-sm cursor-pointer"
                          : "rounded-lg px-2.5 py-1 text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer"
                      }
                    >
                      {scaleId === "10-point" ? "10-pt" : "4.0"}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Cumulative GPA ({scaleConfig.label})
                </p>
                <p className="mt-1 font-mono text-4xl font-bold tabular-nums tracking-tight text-foreground">
                  {cgpaSummary.cgpa != null ? cgpaSummary.cgpa.toFixed(2) : "—"}
                  <span className="ml-1.5 text-base font-medium text-muted-foreground">
                    / {scaleConfig.maxPoints.toFixed(1)}
                  </span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 border-t border-border/75 pt-4 text-xs">
              <div>
                <p className="text-muted-foreground">Semesters</p>
                <p className="mt-0.5 font-mono text-sm font-bold text-foreground">
                  {cgpaSummary.completedSemesters}/{semesters.length}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Graded Cr.</p>
                <p className="mt-0.5 font-mono text-sm font-bold text-foreground">
                  {cgpaSummary.gradedCredits}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Total Cr.</p>
                <p className="mt-0.5 font-mono text-sm font-bold text-foreground">
                  {cgpaSummary.totalCredits}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-start justify-between gap-2">
            <div>
              <CardTitle className="inline-flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-teal" aria-hidden="true" />
                Academic Performance Trend
              </CardTitle>
              <CardDescription>
                Weighted SGPA progression across completed semesters
              </CardDescription>
            </div>
            <Badge variant="outline">{chartData.length} graded</Badge>
          </CardHeader>
          <CardContent>
            {chartData.length === 0 ? (
              <div className="flex h-52 items-center justify-center rounded-xl border border-dashed border-border-strong bg-muted/20 px-4 text-center text-sm text-muted-foreground">
                Assign grades to courses (or set a manual SGPA override) to plot your trend chart.
              </div>
            ) : (
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="academicSgpaFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={chartColors.stroke} stopOpacity={0.3} />
                        <stop offset="95%" stopColor={chartColors.stroke} stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={chartColors.grid}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: chartColors.tick, fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, scaleConfig.maxPoints]}
                      tick={{ fill: chartColors.tick, fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: chartColors.tooltipBg,
                        borderColor: chartColors.tooltipBorder,
                        borderRadius: "12px",
                        color: chartColors.tooltipText,
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="sgpa"
                      name="SGPA"
                      stroke={chartColors.stroke}
                      strokeWidth={2.5}
                      fill="url(#academicSgpaFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Semester-wise Breakdown & Inline What-If Grade Calculator */}
      <div className="space-y-4">
        {cgpaSummary.semesterBreakdowns.map((summary) => {
          const semester = semesters.find((s) => s.id === summary.semesterId);
          const semCourses = courses.filter((c) => c.semester_id === summary.semesterId);
          if (!semester) return null;

          return (
            <Card key={semester.id}>
              <CardHeader className="flex flex-col gap-3 border-b border-border/75 pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle>{semester.name}</CardTitle>
                    <Badge variant="outline">Term {semester.term_number}</Badge>
                    {summary.isOverridden && <Badge variant="lavender">Manual override</Badge>}
                  </div>
                  <CardDescription>
                    {summary.gradedCourseCount}/{summary.courseCount} graded ·{" "}
                    {summary.totalCredits} total credits
                  </CardDescription>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                      SGPA
                    </p>
                    <p className="font-mono text-2xl font-bold tabular-nums text-foreground">
                      {summary.sgpa != null ? summary.sgpa.toFixed(2) : "—"}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onEditSemester(semester)}
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Override
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="p-4 sm:p-5">
                {semCourses.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No courses in this semester yet. Add courses or set a manual SGPA override
                    above.
                  </p>
                ) : (
                  <div className="divide-y divide-border/70">
                    {semCourses.map((course) => (
                      <div
                        key={course.id}
                        className="flex flex-col gap-2.5 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-primary">
                              {course.code}
                            </span>
                            <span className="text-sm font-medium text-foreground">
                              {course.title}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground">{course.credits} credits</p>
                        </div>

                        <select
                          id={`quick-grade-${course.id}`}
                          name={`quick-grade-${course.id}`}
                          aria-label={`Grade for ${course.title}`}
                          value={course.letter_grade ?? ""}
                          onChange={(e) => {
                            const letter = e.target.value;
                            const found = scaleConfig.grades.find((g) => g.letter === letter);
                            void onQuickGradeChange({
                              ...course,
                              letter_grade: letter || null,
                              grade_point: found ? found.points : null,
                            });
                          }}
                          className="h-9 rounded-xl border border-input bg-card px-3 text-xs font-medium text-foreground cursor-pointer sm:w-40"
                        >
                          <option value="">Not graded</option>
                          {scaleConfig.grades.map((g) => (
                            <option key={g.letter} value={g.letter}>
                              {g.letter} ({g.points})
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
