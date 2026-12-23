import type {
  AcademicAssessment,
  AcademicCourse,
  AcademicHubSnapshot,
  AcademicOverviewStats,
  AcademicSemester,
  AttendanceHealth,
  CourseAttendanceStats,
  CumulativeGpaSummary,
  GradingScaleId,
  SemesterGpaSummary,
} from "@/features/academic-hub/types";

export interface GradeOption {
  letter: string;
  points: number;
}

export const GRADING_SCALE_OPTIONS: Record<
  GradingScaleId,
  { label: string; maxPoints: number; grades: readonly GradeOption[] }
> = {
  "10-point": {
    label: "10-Point Scale (CGPA)",
    maxPoints: 10,
    grades: [
      { letter: "O", points: 10 },
      { letter: "A+", points: 9 },
      { letter: "A", points: 8 },
      { letter: "B+", points: 7 },
      { letter: "B", points: 6 },
      { letter: "C", points: 5 },
      { letter: "P", points: 4 },
      { letter: "F", points: 0 },
    ],
  },
  "4-point": {
    label: "4.0 Scale (GPA)",
    maxPoints: 4,
    grades: [
      { letter: "A", points: 4.0 },
      { letter: "A-", points: 3.7 },
      { letter: "B+", points: 3.3 },
      { letter: "B", points: 3.0 },
      { letter: "B-", points: 2.7 },
      { letter: "C+", points: 2.3 },
      { letter: "C", points: 2.0 },
      { letter: "D", points: 1.0 },
      { letter: "F", points: 0.0 },
    ],
  },
};

function roundToTwo(value: number): number {
  return Math.round(value * 100) / 100;
}

export function calculateCourseAttendance(
  classesAttended: number,
  classesHeld: number,
  targetPct = 75,
): CourseAttendanceStats {
  const safeTarget = Math.min(100, Math.max(1, targetPct));
  const held = Math.max(0, Math.floor(classesHeld));
  const attended = Math.min(held, Math.max(0, Math.floor(classesAttended)));

  if (held === 0) {
    return {
      percentage: null,
      status: "no_data",
      targetPct: safeTarget,
      classesNeededForTarget: 0,
      safeSkipsAllowed: 0,
    };
  }

  const pct = roundToTwo((attended / held) * 100);
  const ratio = safeTarget / 100;

  let status: AttendanceHealth = "safe";
  if (pct < safeTarget) {
    status = "danger";
  } else if (pct < safeTarget + 5) {
    status = "warning";
  }

  let classesNeededForTarget = 0;
  let safeSkipsAllowed = 0;

  if (pct < safeTarget) {
    if (ratio >= 1) {
      classesNeededForTarget = 0;
    } else {
      // Solve (attended + x) / (held + x) >= ratio
      const rawNeeded = (ratio * held - attended) / (1 - ratio);
      classesNeededForTarget = Math.max(0, Math.ceil(rawNeeded));
    }
  } else {
    // Solve attended / (held + x) >= ratio
    const rawSkips = (attended - ratio * held) / ratio;
    safeSkipsAllowed = Math.max(0, Math.floor(rawSkips));
  }

  return {
    percentage: pct,
    status,
    targetPct: safeTarget,
    classesNeededForTarget,
    safeSkipsAllowed,
  };
}

export function calculateSemesterSgpa(
  semester: AcademicSemester,
  courses: readonly AcademicCourse[],
): SemesterGpaSummary {
  const semesterCourses = courses.filter((course) => course.semester_id === semester.id);
  const totalCredits = semesterCourses.reduce((sum, c) => sum + c.credits, 0);

  let weightedSum = 0;
  let gradedCredits = 0;
  let gradedCourseCount = 0;

  for (const course of semesterCourses) {
    if (typeof course.grade_point === "number" && !Number.isNaN(course.grade_point)) {
      weightedSum += course.grade_point * course.credits;
      gradedCredits += course.credits;
      gradedCourseCount += 1;
    }
  }

  const hasOverride =
    typeof semester.sgpa_override === "number" && !Number.isNaN(semester.sgpa_override);

  const sgpa = hasOverride
    ? roundToTwo(semester.sgpa_override!)
    : gradedCredits > 0
      ? roundToTwo(weightedSum / gradedCredits)
      : null;

  return {
    semesterId: semester.id,
    semesterName: semester.name,
    termNumber: semester.term_number,
    sgpa,
    totalCredits: roundToTwo(totalCredits),
    gradedCredits: roundToTwo(gradedCredits),
    courseCount: semesterCourses.length,
    gradedCourseCount,
    isOverridden: hasOverride,
  };
}

export function calculateCumulativeCgpa(
  semesters: readonly AcademicSemester[],
  courses: readonly AcademicCourse[],
): CumulativeGpaSummary {
  const sortedSemesters = [...semesters].sort((a, b) => a.term_number - b.term_number);
  const breakdowns = sortedSemesters.map((semester) => calculateSemesterSgpa(semester, courses));

  let totalWeighted = 0;
  let totalGradedCredits = 0;
  let totalCredits = 0;
  let completedSemesters = 0;

  for (const summary of breakdowns) {
    totalCredits += summary.totalCredits;
    if (summary.sgpa !== null) {
      completedSemesters += 1;
      const weightCredits =
        summary.gradedCredits > 0 ? summary.gradedCredits : summary.totalCredits;
      if (weightCredits > 0) {
        totalWeighted += summary.sgpa * weightCredits;
        totalGradedCredits += weightCredits;
      }
    }
  }

  return {
    cgpa: totalGradedCredits > 0 ? roundToTwo(totalWeighted / totalGradedCredits) : null,
    totalCredits: roundToTwo(totalCredits),
    gradedCredits: roundToTwo(totalGradedCredits),
    completedSemesters,
    semesterBreakdowns: breakdowns,
  };
}

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isAssessmentOverdue(
  assessment: AcademicAssessment,
  todayIso = getTodayIsoDate(),
): boolean {
  if (assessment.status === "completed" || !assessment.due_date) {
    return false;
  }
  return assessment.due_date < todayIso;
}

export function isAssessmentDueSoon(
  assessment: AcademicAssessment,
  todayIso = getTodayIsoDate(),
  windowDays = 7,
): boolean {
  if (assessment.status === "completed" || !assessment.due_date) {
    return false;
  }
  if (assessment.due_date < todayIso) {
    return false;
  }
  const today = new Date(`${todayIso}T00:00:00`);
  const due = new Date(`${assessment.due_date}T00:00:00`);
  const diffDays = (due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= windowDays;
}

export function computeAcademicOverview(
  snapshot: AcademicHubSnapshot,
  todayIso = getTodayIsoDate(),
): AcademicOverviewStats {
  let totalClassesHeld = 0;
  let totalClassesAttended = 0;
  let atRiskCourseCount = 0;

  for (const course of snapshot.courses) {
    totalClassesHeld += course.classes_held;
    totalClassesAttended += course.classes_attended;
    const stats = calculateCourseAttendance(
      course.classes_attended,
      course.classes_held,
      course.target_attendance_pct,
    );
    if (stats.status === "danger") {
      atRiskCourseCount += 1;
    }
  }

  let pendingAssessments = 0;
  let overdueAssessments = 0;
  let dueSoonAssessments = 0;
  let completedAssessments = 0;

  for (const item of snapshot.assessments) {
    if (item.status === "completed") {
      completedAssessments += 1;
      continue;
    }
    pendingAssessments += 1;
    if (isAssessmentOverdue(item, todayIso)) {
      overdueAssessments += 1;
    } else if (isAssessmentDueSoon(item, todayIso)) {
      dueSoonAssessments += 1;
    }
  }

  return {
    semesterCount: snapshot.semesters.length,
    courseCount: snapshot.courses.length,
    totalClassesHeld,
    totalClassesAttended,
    overallAttendancePct:
      totalClassesHeld > 0 ? roundToTwo((totalClassesAttended / totalClassesHeld) * 100) : null,
    atRiskCourseCount,
    pendingAssessments,
    overdueAssessments,
    dueSoonAssessments,
    completedAssessments,
  };
}
