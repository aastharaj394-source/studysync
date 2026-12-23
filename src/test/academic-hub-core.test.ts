import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  calculateCourseAttendance,
  calculateCumulativeCgpa,
  calculateSemesterSgpa,
  computeAcademicOverview,
} from "@/features/academic-hub/lib/calculations";
import type {
  AcademicAssessment,
  AcademicCourse,
  AcademicSemester,
} from "@/features/academic-hub/types";

const mockGetSupabaseClient = vi.fn();

vi.mock("@/lib/supabase", () => ({
  getSupabaseClient: () => mockGetSupabaseClient(),
}));

import {
  clearLocalAcademicSnapshot,
  createEmptyAcademicSnapshot,
  fetchAcademicHub,
  generateLocalId,
  readLocalAcademicSnapshot,
  resetAcademicMissingSchemaCacheForTests,
  writeLocalAcademicSnapshot,
} from "@/features/academic-hub/services/academic-service";

const SEM_1: AcademicSemester = {
  id: "sem-1",
  name: "Semester 1",
  term_number: 1,
  is_current: false,
};

const SEM_2: AcademicSemester = {
  id: "sem-2",
  name: "Semester 2",
  term_number: 2,
  is_current: true,
};

const COURSES: AcademicCourse[] = [
  {
    id: "c-dsa",
    semester_id: "sem-1",
    code: "CS201",
    title: "Data Structures",
    credits: 4,
    grade_point: 9,
    letter_grade: "A+",
    classes_held: 20,
    classes_attended: 18,
    target_attendance_pct: 75,
    accent: "royal",
  },
  {
    id: "c-os",
    semester_id: "sem-1",
    code: "CS202",
    title: "Operating Systems",
    credits: 3,
    grade_point: 8,
    letter_grade: "A",
    classes_held: 20,
    classes_attended: 13,
    target_attendance_pct: 75,
    accent: "teal",
  },
  {
    id: "c-math",
    semester_id: "sem-2",
    code: "MA201",
    title: "Discrete Mathematics",
    credits: 4,
    grade_point: null,
    letter_grade: null,
    classes_held: 10,
    classes_attended: 8,
    target_attendance_pct: 75,
    accent: "lavender",
  },
];

const ASSESSMENTS: AcademicAssessment[] = [
  {
    id: "a-1",
    semester_id: "sem-2",
    course_id: "c-math",
    title: "Graph Theory Problem Set",
    kind: "assignment",
    due_date: "2026-12-20",
    priority: "high",
    status: "pending",
  },
  {
    id: "a-2",
    semester_id: "sem-2",
    course_id: "c-math",
    title: "Midterm Quiz",
    kind: "quiz",
    due_date: "2026-12-26",
    priority: "medium",
    status: "in_progress",
  },
  {
    id: "a-3",
    semester_id: "sem-1",
    course_id: "c-dsa",
    title: "Lab 1",
    kind: "lab",
    due_date: "2026-12-01",
    priority: "low",
    status: "completed",
  },
];

describe("Phase 4A: Academic Hub calculations & persistence", () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetAcademicMissingSchemaCacheForTests();
    mockGetSupabaseClient.mockReset();
    mockGetSupabaseClient.mockReturnValue(null);
  });

  it("calculates attendance health, safe skips, and classes needed accurately", () => {
    const safe = calculateCourseAttendance(18, 20, 75);
    expect(safe.percentage).toBe(90);
    expect(safe.status).toBe("safe");
    expect(safe.safeSkipsAllowed).toBe(4);
    expect(safe.classesNeededForTarget).toBe(0);

    const danger = calculateCourseAttendance(13, 20, 75);
    expect(danger.percentage).toBe(65);
    expect(danger.status).toBe("danger");
    // (13 + 8) / (20 + 8) = 21/28 = 75%
    expect(danger.classesNeededForTarget).toBe(8);
    expect(danger.safeSkipsAllowed).toBe(0);

    const warning = calculateCourseAttendance(15, 20, 75);
    expect(warning.percentage).toBe(75);
    expect(warning.status).toBe("warning");
    expect(warning.safeSkipsAllowed).toBe(0);

    const empty = calculateCourseAttendance(0, 0, 75);
    expect(empty.percentage).toBeNull();
    expect(empty.status).toBe("no_data");
  });

  it("computes weighted SGPA, CGPA, and supports manual semester SGPA overrides", () => {
    const sem1Summary = calculateSemesterSgpa(SEM_1, COURSES);
    // (9*4 + 8*3) / 7 = 60 / 7 = 8.57
    expect(sem1Summary.sgpa).toBe(8.57);
    expect(sem1Summary.totalCredits).toBe(7);
    expect(sem1Summary.gradedCourseCount).toBe(2);

    const sem2Summary = calculateSemesterSgpa(SEM_2, COURSES);
    expect(sem2Summary.sgpa).toBeNull();
    expect(sem2Summary.totalCredits).toBe(4);

    const cgpa = calculateCumulativeCgpa([SEM_1, SEM_2], COURSES);
    expect(cgpa.cgpa).toBe(8.57);
    expect(cgpa.completedSemesters).toBe(1);
    expect(cgpa.totalCredits).toBe(11);

    const withOverride = calculateCumulativeCgpa(
      [SEM_1, { ...SEM_2, sgpa_override: 9.25 }],
      COURSES,
    );
    // (8.57 * 7 + 9.25 * 4) / 11 = 96.99 / 11 = 8.82
    expect(withOverride.cgpa).toBe(8.82);
    expect(withOverride.completedSemesters).toBe(2);
  });

  it("computes overview metrics including overdue and due-soon assessments", () => {
    const overview = computeAcademicOverview(
      {
        semesters: [SEM_1, SEM_2],
        courses: COURSES,
        assessments: ASSESSMENTS,
        grading_scale: "10-point",
      },
      "2026-12-23",
    );

    expect(overview.semesterCount).toBe(2);
    expect(overview.courseCount).toBe(3);
    expect(overview.totalClassesHeld).toBe(50);
    expect(overview.totalClassesAttended).toBe(39);
    expect(overview.overallAttendancePct).toBe(78);
    expect(overview.atRiskCourseCount).toBe(1);
    expect(overview.pendingAssessments).toBe(2);
    expect(overview.overdueAssessments).toBe(1);
    expect(overview.dueSoonAssessments).toBe(1);
    expect(overview.completedAssessments).toBe(1);
  });

  it("persists snapshots per user in localStorage and isolates users", () => {
    const snap = {
      ...createEmptyAcademicSnapshot("4-point"),
      semesters: [SEM_1],
      courses: [COURSES[0]!],
      assessments: [ASSESSMENTS[2]!],
    };
    writeLocalAcademicSnapshot("student-a", snap);

    expect(readLocalAcademicSnapshot("student-a").courses).toHaveLength(1);
    expect(readLocalAcademicSnapshot("student-a").grading_scale).toBe("4-point");
    expect(readLocalAcademicSnapshot("student-b").courses).toHaveLength(0);

    clearLocalAcademicSnapshot("student-a");
    expect(readLocalAcademicSnapshot("student-a").courses).toHaveLength(0);
  });

  it("falls back honestly to local_fallback on missing schema and caches detection", async () => {
    const selectSpy = vi.fn(async () => ({
      data: null,
      error: { code: "PGRST205", message: "Could not find the table 'public.academic_semesters'" },
    }));

    mockGetSupabaseClient.mockReturnValue({
      from: () => ({
        select: () => ({
          eq: selectSpy,
        }),
      }),
    });

    const first = await fetchAcademicHub("student-x");
    expect(first.mode).toBe("local_fallback");
    expect(first.notice).toMatch(/saved locally/i);
    expect(selectSpy).toHaveBeenCalledTimes(3);

    // Second fetch uses cached missing-schema detection without redundant failing network calls
    const second = await fetchAcademicHub("student-x");
    expect(second.mode).toBe("local_fallback");
    expect(selectSpy).toHaveBeenCalledTimes(3);
  });

  it("generates valid RFC 4122 UUID v4 strings even when randomUUID is unavailable", () => {
    const uuidV4Pattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    expect(generateLocalId("sem")).toMatch(uuidV4Pattern);

    const originalRandomUUID = crypto.randomUUID;
    Object.defineProperty(crypto, "randomUUID", { value: undefined, configurable: true });
    try {
      expect(generateLocalId("crs")).toMatch(uuidV4Pattern);
      expect(generateLocalId("asg")).toMatch(uuidV4Pattern);
    } finally {
      Object.defineProperty(crypto, "randomUUID", {
        value: originalRandomUUID,
        configurable: true,
      });
    }
  });
});
