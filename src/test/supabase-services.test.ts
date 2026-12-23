import { beforeEach, describe, expect, it, vi } from "vitest";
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
  fetchStudentProfile,
  MissingProfilesSchemaError,
  saveStudentProfile,
} from "@/features/onboarding/profile-service";
import {
  deleteAcademicAssessmentRemote,
  deleteAcademicCourseRemote,
  deleteAcademicSemesterRemote,
  fetchAcademicHub,
  resetAcademicMissingSchemaCacheForTests,
  saveAcademicAssessment,
  saveAcademicCourse,
  saveAcademicSemester,
} from "@/features/academic-hub/services/academic-service";
import {
  fetchAllStudyProgress,
  resetMissingSchemaCacheForTests,
  upsertStudyProgress,
} from "@/features/study-materials/services/progress-service";

const SAMPLE_PROFILE_ROW = {
  id: "11111111-1111-4111-8111-111111111111",
  full_name: "Aastha Raj",
  institution: "Demo Institute of Technology",
  degree_program: "B.Tech",
  major: "Computer Science",
  academic_year: "year_2",
  current_semester: 4,
  graduation_year: 2028,
  grading_scale: "cgpa_10",
  target_role: "Software Engineer",
  focus_areas: ["academics", "skills"],
  weekly_study_goal_hours: 20,
  onboarding_completed: true,
  updated_at: "2026-12-23T12:00:00.000Z",
};

const SAMPLE_SEMESTER: AcademicSemester = {
  id: "22222222-2222-4222-8222-222222222222",
  name: "Semester 4",
  term_number: 4,
  start_date: "2026-07-01",
  end_date: "2026-12-15",
  is_current: true,
  sgpa_override: null,
};

const SAMPLE_COURSE: AcademicCourse = {
  id: "33333333-3333-4333-8333-333333333333",
  semester_id: SAMPLE_SEMESTER.id,
  code: "CS204",
  title: "Algorithms",
  credits: 4,
  instructor: "Dr. Rao",
  grade_point: 9,
  letter_grade: "A+",
  classes_held: 20,
  classes_attended: 18,
  target_attendance_pct: 75,
  accent: "royal",
};

const SAMPLE_ASSESSMENT: AcademicAssessment = {
  id: "44444444-4444-4444-8444-444444444444",
  semester_id: SAMPLE_SEMESTER.id,
  course_id: SAMPLE_COURSE.id,
  title: "DP Lab Sheet",
  kind: "lab",
  due_date: "2026-12-28",
  priority: "high",
  status: "pending",
  weight_pct: 15,
  notes: "Review memoization first",
  completed_at: "2026-12-23T12:00:00.000Z",
};

describe("Phase 2E: Strictly typed Supabase services", () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetMissingSchemaCacheForTests();
    resetAcademicMissingSchemaCacheForTests();
    mockGetSupabaseClient.mockReset();
    mockGetSupabaseClient.mockReturnValue(null);
  });

  it("reads, upserts, and maps errors in profile-service", async () => {
    const maybeSingle = vi.fn().mockResolvedValueOnce({ data: SAMPLE_PROFILE_ROW, error: null });
    const single = vi.fn().mockResolvedValueOnce({ data: SAMPLE_PROFILE_ROW, error: null });
    const upsertSpy = vi.fn(() => ({ select: () => ({ single }) }));

    mockGetSupabaseClient.mockReturnValue({
      from: (table: string) => {
        expect(table).toBe("profiles");
        return {
          select: () => ({ eq: () => ({ maybeSingle }) }),
          upsert: upsertSpy,
        };
      },
    });

    const loaded = await fetchStudentProfile(SAMPLE_PROFILE_ROW.id);
    expect(loaded.status).toBe("ready");
    expect(loaded.profile?.full_name).toBe("Aastha Raj");

    const saved = await saveStudentProfile(
      SAMPLE_PROFILE_ROW.id,
      {
        fullName: "Aastha Raj",
        institution: "Demo Institute of Technology",
        degreeProgram: "B.Tech",
        major: "Computer Science",
        academicYear: "year_2",
        currentSemester: 4,
        graduationYear: 2028,
        gradingScale: "cgpa_10",
        targetRole: "Software Engineer",
        focusAreas: ["academics", "skills"],
        weeklyStudyGoalHours: 20,
      },
      { onboardingCompleted: true },
    );
    expect(saved.onboarding_completed).toBe(true);
    expect(upsertSpy).toHaveBeenCalledWith(
      expect.objectContaining({ id: SAMPLE_PROFILE_ROW.id, onboarding_completed: true }),
      { onConflict: "id" },
    );

    // Error handling: missing schema & generic Supabase error
    const missingSingle = vi.fn().mockResolvedValueOnce({
      data: null,
      error: { code: "PGRST205", message: "Could not find the table 'public.profiles'" },
    });
    mockGetSupabaseClient.mockReturnValue({
      from: () => ({
        upsert: () => ({ select: () => ({ single: missingSingle }) }),
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({
              data: null,
              error: { code: "50000", message: "Upstream database error" },
            }),
          }),
        }),
      }),
    });

    const errRes = await fetchStudentProfile(SAMPLE_PROFILE_ROW.id);
    expect(errRes.status).toBe("error");
    expect(errRes.errorMessage).toContain("Upstream database error");

    await expect(
      saveStudentProfile(
        SAMPLE_PROFILE_ROW.id,
        {
          fullName: "Aastha Raj",
          institution: "Demo Institute of Technology",
          degreeProgram: "B.Tech",
          major: "Computer Science",
          academicYear: "year_2",
          currentSemester: 4,
          graduationYear: 2028,
          gradingScale: "cgpa_10",
          targetRole: "Software Engineer",
          focusAreas: ["academics"],
          weeklyStudyGoalHours: 18,
        },
        { onboardingCompleted: false },
      ),
    ).rejects.toBeInstanceOf(MissingProfilesSchemaError);
  });

  it("reads, bookmarks, toggles completion, and handles errors in progress-service", async () => {
    const upsertSpy = vi.fn((payload: Record<string, unknown>) => ({
      select: () => ({
        single: async () => ({
          data: { ...payload, updated_at: "2026-12-23T12:05:00.000Z" },
          error: null,
        }),
      }),
    }));

    mockGetSupabaseClient.mockReturnValue({
      from: (table: string) => {
        expect(table).toBe("study_material_progress");
        return {
          select: () => ({
            eq: async () => ({
              data: [
                {
                  subject_slug: "dsa",
                  topic_id: "dsa-big-o",
                  status: "in_progress",
                  is_bookmarked: false,
                  last_viewed_at: "2026-12-23T12:00:00.000Z",
                  completed_at: null,
                  updated_at: "2026-12-23T12:00:00.000Z",
                },
              ],
              error: null,
            }),
          }),
          upsert: upsertSpy,
        };
      },
    });

    const loaded = await fetchAllStudyProgress(SAMPLE_PROFILE_ROW.id);
    expect(loaded.mode).toBe("supabase");
    expect(loaded.records["dsa-big-o"]?.is_bookmarked).toBe(false);

    // Bookmark while in_progress clears completed_at to satisfy DB check constraint
    const bookmarked = await upsertStudyProgress(
      SAMPLE_PROFILE_ROW.id,
      {
        subject_slug: "dsa",
        topic_id: "dsa-big-o",
        status: "in_progress",
        is_bookmarked: true,
        completed_at: "2026-12-23T12:00:00.000Z",
      },
      "supabase",
    );
    expect(bookmarked.mode).toBe("supabase");
    expect(bookmarked.record.is_bookmarked).toBe(true);
    expect(bookmarked.record.completed_at).toBeNull();
    expect(upsertSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: SAMPLE_PROFILE_ROW.id,
        completed_at: null,
        is_bookmarked: true,
      }),
      { onConflict: "user_id,topic_id" },
    );

    // Supabase error path returns mode: 'error' with local fallback records preserved
    mockGetSupabaseClient.mockReturnValue({
      from: () => ({
        select: () => ({
          eq: async () => ({ data: null, error: { code: "42501", message: "Permission denied" } }),
        }),
      }),
    });
    const failed = await fetchAllStudyProgress(SAMPLE_PROFILE_ROW.id);
    expect(failed.mode).toBe("error");
    expect(failed.notice).toContain("Permission denied");
  });

  it("supports typed CRUD for semesters, courses, and assessments plus delete scoping", async () => {
    const capturedUpserts: Record<string, Record<string, unknown>> = {};
    const capturedDeletes: string[] = [];

    mockGetSupabaseClient.mockReturnValue({
      from: (table: string) => ({
        select: () => ({
          eq: async () => ({ data: [], error: null }),
        }),
        upsert: (payload: Record<string, unknown>) => {
          capturedUpserts[table] = payload;
          return {
            select: () => ({
              single: async () => ({ data: payload, error: null }),
            }),
          };
        },
        delete: () => ({
          eq: (col1: string, val1: string) => ({
            eq: async (col2: string, val2: string) => {
              capturedDeletes.push(`${table}:${col1}=${val1}:${col2}=${val2}`);
              return { error: null };
            },
          }),
        }),
      }),
    });

    const loaded = await fetchAcademicHub(SAMPLE_PROFILE_ROW.id);
    expect(loaded.mode).toBe("supabase");

    const sem = await saveAcademicSemester(SAMPLE_PROFILE_ROW.id, SAMPLE_SEMESTER, "supabase");
    expect(sem.semester.id).toBe(SAMPLE_SEMESTER.id);

    const crs = await saveAcademicCourse(SAMPLE_PROFILE_ROW.id, SAMPLE_COURSE, "supabase");
    expect(crs.course.semester_id).toBe(SAMPLE_SEMESTER.id);

    // Pending assessment with stray completed_at must normalize to null before insert
    const asg = await saveAcademicAssessment(SAMPLE_PROFILE_ROW.id, SAMPLE_ASSESSMENT, "supabase");
    expect(asg.assessment.completed_at).toBeNull();
    expect(capturedUpserts["academic_assessments"]?.completed_at).toBeNull();
    expect(capturedUpserts["academic_semesters"]?.user_id).toBe(SAMPLE_PROFILE_ROW.id);
    expect(capturedUpserts["academic_courses"]?.user_id).toBe(SAMPLE_PROFILE_ROW.id);

    expect(
      await deleteAcademicAssessmentRemote(SAMPLE_PROFILE_ROW.id, SAMPLE_ASSESSMENT.id, "supabase"),
    ).toBe("supabase");
    expect(
      await deleteAcademicCourseRemote(SAMPLE_PROFILE_ROW.id, SAMPLE_COURSE.id, "supabase"),
    ).toBe("supabase");
    expect(
      await deleteAcademicSemesterRemote(SAMPLE_PROFILE_ROW.id, SAMPLE_SEMESTER.id, "supabase"),
    ).toBe("supabase");

    expect(capturedDeletes).toEqual([
      `academic_assessments:user_id=${SAMPLE_PROFILE_ROW.id}:id=${SAMPLE_ASSESSMENT.id}`,
      `academic_courses:user_id=${SAMPLE_PROFILE_ROW.id}:id=${SAMPLE_COURSE.id}`,
      `academic_semesters:user_id=${SAMPLE_PROFILE_ROW.id}:id=${SAMPLE_SEMESTER.id}`,
    ]);
  });

  it("throws descriptive errors on remote Academic Hub failures and falls back cleanly when unconfigured", async () => {
    const local = await fetchAcademicHub(SAMPLE_PROFILE_ROW.id);
    expect(local.mode).toBe("local_fallback");

    mockGetSupabaseClient.mockReturnValue({
      from: () => ({
        upsert: () => ({
          select: () => ({
            single: async () => ({
              data: null,
              error: { code: "23503", message: "Foreign key violation" },
            }),
          }),
        }),
      }),
    });

    await expect(
      saveAcademicCourse(SAMPLE_PROFILE_ROW.id, SAMPLE_COURSE, "supabase"),
    ).rejects.toThrow("Foreign key violation");
  });
});
