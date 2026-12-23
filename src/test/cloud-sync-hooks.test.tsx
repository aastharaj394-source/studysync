import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AcademicSemester } from "@/features/academic-hub/types";

const mockAuthState = vi.hoisted(() => ({ userId: "user-a" as string | null }));
const mockGetSupabaseClient = vi.fn();

vi.mock("@/features/auth/use-auth", () => ({
  useAuth: () => ({
    user: mockAuthState.userId ? { id: mockAuthState.userId } : null,
  }),
}));

vi.mock("@/lib/supabase", () => ({
  getSupabaseClient: () => mockGetSupabaseClient(),
}));

import { useAcademicHub } from "@/features/academic-hub/hooks/use-academic-hub";
import {
  readLocalAcademicSnapshot,
  resetAcademicMissingSchemaCacheForTests,
  writeLocalAcademicSnapshot,
} from "@/features/academic-hub/services/academic-service";
import { useStudyProgress } from "@/features/study-materials/hooks/use-study-progress";
import {
  resetMissingSchemaCacheForTests,
  writeLocalStudyProgress,
} from "@/features/study-materials/services/progress-service";

const SEM_1: AcademicSemester = {
  id: "11111111-1111-4111-8111-111111111111",
  name: "Semester 1",
  term_number: 1,
  is_current: true,
};

const SEM_2: AcademicSemester = {
  id: "22222222-2222-4222-8222-222222222222",
  name: "Semester 2",
  term_number: 2,
  is_current: false,
};

const COURSE_IN_SEM_1 = {
  id: "33333333-3333-4333-8333-333333333333",
  semester_id: SEM_1.id,
  code: "CS101",
  title: "Intro to CS",
  credits: 4,
  classes_held: 10,
  classes_attended: 9,
  target_attendance_pct: 75,
  accent: "royal" as const,
};

const ORPHAN_SEM_ASSESSMENT = {
  id: "44444444-4444-4444-8444-444444444444",
  semester_id: null,
  course_id: COURSE_IN_SEM_1.id,
  title: "Course-only Lab",
  kind: "lab" as const,
  priority: "medium" as const,
  status: "pending" as const,
};

describe("Phase 2F: Live Supabase hook integration & data safety", () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetMissingSchemaCacheForTests();
    resetAcademicMissingSchemaCacheForTests();
    mockAuthState.userId = "user-a";
    mockGetSupabaseClient.mockReset();
    mockGetSupabaseClient.mockReturnValue(null);
  });

  it("useStudyProgress reads from Supabase, toggles bookmark/complete, rolls back on error, and isolates user switches", async () => {
    const remoteByUser: Record<string, Array<Record<string, unknown>>> = {
      "user-a": [
        {
          subject_slug: "dsa",
          topic_id: "dsa-big-o",
          status: "in_progress",
          is_bookmarked: false,
          last_viewed_at: "2026-12-23T10:00:00.000Z",
          completed_at: null,
          updated_at: "2026-12-23T10:00:00.000Z",
        },
      ],
      "user-b": [],
    };
    let failNextUpsert = false;

    mockGetSupabaseClient.mockReturnValue({
      from: () => ({
        select: () => ({
          eq: async (_col: string, uid: string) => ({
            data: remoteByUser[uid] ?? [],
            error: null,
          }),
        }),
        upsert: (payload: Record<string, unknown>) => ({
          select: () => ({
            single: async () => {
              if (failNextUpsert) {
                return { data: null, error: { code: "50000", message: "Network write failed" } };
              }
              return {
                data: { ...payload, updated_at: "2026-12-23T10:05:00.000Z" },
                error: null,
              };
            },
          }),
        }),
      }),
    });

    // Seed pre-existing local data and verify cloud mode does not overwrite it
    writeLocalStudyProgress("user-a", {
      "c-local-only": {
        subject_slug: "c",
        topic_id: "c-local-only",
        status: "completed",
        is_bookmarked: true,
      },
    });

    const { result, rerender } = renderHook(() => useStudyProgress());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.storageMode).toBe("supabase");
    expect(result.current.progressMap["dsa-big-o"]?.status).toBe("in_progress");

    await act(async () => {
      await result.current.toggleBookmark("dsa", "dsa-big-o");
    });
    expect(result.current.progressMap["dsa-big-o"]?.is_bookmarked).toBe(true);
    expect(result.current.error).toBeNull();

    // Failed cloud write rolls back optimistic completion and surfaces error
    failNextUpsert = true;
    await act(async () => {
      await result.current.toggleTopicComplete("dsa", "dsa-big-o");
    });
    expect(result.current.progressMap["dsa-big-o"]?.status).toBe("in_progress");
    expect(result.current.error).toContain("Network write failed");

    // Pre-existing local-only record remains untouched
    expect(window.localStorage.getItem("studysync-study-progress:user-a")).toContain(
      "c-local-only",
    );

    // Switching accounts resets state and loads User B's isolated records
    mockAuthState.userId = "user-b";
    rerender();
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.progressMap["dsa-big-o"]).toBeUndefined();
  });

  it("useStudyProgress skips automatic markTopicViewed writes while in error mode", async () => {
    const upsertSpy = vi.fn();
    mockGetSupabaseClient.mockReturnValue({
      from: () => ({
        select: () => ({
          eq: async () => ({
            data: null,
            error: { code: "08006", message: "Offline" },
          }),
        }),
        upsert: upsertSpy,
      }),
    });

    const { result } = renderHook(() => useStudyProgress());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.storageMode).toBe("error");

    await act(async () => {
      await result.current.markTopicViewed("dsa", "dsa-big-o");
    });
    expect(upsertSpy).not.toHaveBeenCalled();
  });

  it("useAcademicHub preserves localStorage on cloud writes, clears prior is_current remotely, and cascades course deletions on assessments", async () => {
    const remoteUpserts: Array<{ table: string; payload: Record<string, unknown> }> = [];
    const remoteDeletes: string[] = [];
    let failNextSave = false;

    mockGetSupabaseClient.mockReturnValue({
      from: (table: string) => ({
        select: () => ({
          eq: async () => {
            if (table === "academic_semesters") return { data: [SEM_1, SEM_2], error: null };
            if (table === "academic_courses") return { data: [COURSE_IN_SEM_1], error: null };
            return { data: [ORPHAN_SEM_ASSESSMENT], error: null };
          },
        }),
        upsert: (payload: Record<string, unknown>) => ({
          select: () => ({
            single: async () => {
              if (failNextSave) {
                return { data: null, error: { code: "50000", message: "Cloud save rejected" } };
              }
              remoteUpserts.push({ table, payload });
              return { data: payload, error: null };
            },
          }),
        }),
        delete: () => ({
          eq: () => ({
            eq: async (_c: string, id: string) => {
              remoteDeletes.push(`${table}:${id}`);
              return { error: null };
            },
          }),
        }),
      }),
    });

    // Seed pre-migration localStorage record — cloud writes MUST NOT wipe it
    writeLocalAcademicSnapshot("user-a", {
      semesters: [
        {
          id: "99999999-9999-4999-8999-999999999999",
          name: "Pre-migration Local Sem",
          term_number: 8,
          is_current: false,
        },
      ],
      courses: [],
      assessments: [],
      grading_scale: "10-point",
    });

    const { result, unmount } = renderHook(() => useAcademicHub());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.storageMode).toBe("supabase");

    // Promote SEM_2 to current — SEM_1 must be updated to is_current: false remotely
    await act(async () => {
      await result.current.upsertSemester({
        id: SEM_2.id,
        name: SEM_2.name,
        term_number: SEM_2.term_number,
        is_current: true,
      });
    });
    expect(
      remoteUpserts.some(
        (u) =>
          u.table === "academic_semesters" &&
          u.payload.id === SEM_1.id &&
          u.payload.is_current === false,
      ),
    ).toBe(true);

    // Changing grading scale updates preference only without erasing pre-migration local semester
    act(() => {
      result.current.setGradingScale("4-point");
    });
    const localAfter = readLocalAcademicSnapshot("user-a");
    expect(localAfter.grading_scale).toBe("4-point");
    expect(localAfter.semesters[0]?.name).toBe("Pre-migration Local Sem");

    // Failed cloud write rolls back and sets error without overwriting localStorage
    failNextSave = true;
    await act(async () => {
      await expect(
        result.current.upsertCourse({
          semester_id: SEM_2.id,
          code: "CS202",
          title: "OS",
          credits: 3,
        }),
      ).rejects.toThrow("Cloud save rejected");
    });
    expect(result.current.error).toContain("Cloud save rejected");
    expect(result.current.snapshot.courses).toHaveLength(1);
    failNextSave = false;

    // Deleting SEM_1 nulls course_id on assessment referencing COURSE_IN_SEM_1 even with semester_id: null
    await act(async () => {
      await result.current.deleteSemester(SEM_1.id);
    });
    expect(remoteDeletes).toContain(`academic_semesters:${SEM_1.id}`);
    expect(result.current.snapshot.courses).toHaveLength(0);
    expect(result.current.snapshot.assessments[0]?.course_id).toBeNull();

    // Unmount and remount verifies refresh reads cleanly from Supabase again
    unmount();
    const { result: reloaded } = renderHook(() => useAcademicHub());
    await waitFor(() => expect(reloaded.current.loading).toBe(false));
    expect(reloaded.current.storageMode).toBe("supabase");
    expect(reloaded.current.snapshot.grading_scale).toBe("4-point");
  });
});
