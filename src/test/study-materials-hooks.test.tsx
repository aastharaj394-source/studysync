import { act, renderHook, waitFor } from "@testing-library/react";
import type { User } from "@supabase/supabase-js";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthContext, type AuthContextValue } from "@/features/auth/auth-context";
import { useStudyProgress } from "@/features/study-materials/hooks/use-study-progress";
import { resetMissingSchemaCacheForTests } from "@/features/study-materials/services/progress-service";

const mockGetSupabaseClient = vi.fn();

vi.mock("@/lib/supabase", () => ({
  getSupabaseClient: () => mockGetSupabaseClient(),
}));

function makeAuthWrapper(userId: string) {
  const value: AuthContextValue = {
    configured: true,
    loading: false,
    session: null,
    user: { id: userId, email: `${userId}@example.edu` } as User,
    emailVerified: true,
    isRecoverySession: false,
    profile: null,
    profileStatus: "ready",
    profileError: null,
    refreshProfile: vi.fn(async () => {}),
    setProfile: vi.fn(),
    clearRecoveryState: vi.fn(),
    signOut: vi.fn(async () => {}),
  };

  return function Wrapper({ children }: { children: ReactNode }) {
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
  };
}

describe("useStudyProgress hook", () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetMissingSchemaCacheForTests();
    mockGetSupabaseClient.mockReset();
    mockGetSupabaseClient.mockReturnValue(null);
  });

  it("toggles bookmark, viewed status, and completion cleanly in local fallback", async () => {
    const { result } = renderHook(() => useStudyProgress(), {
      wrapper: makeAuthWrapper("student-1"),
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    expect(result.current.storageMode).toBe("local_fallback");

    await act(async () => {
      await result.current.markTopicViewed("dsa", "dsa-arrays");
    });
    expect(result.current.getTopicProgress("dsa", "dsa-arrays").status).toBe("in_progress");

    await act(async () => {
      await result.current.toggleBookmark("dsa", "dsa-arrays");
    });
    expect(result.current.getTopicProgress("dsa", "dsa-arrays").is_bookmarked).toBe(true);

    await act(async () => {
      await result.current.toggleTopicComplete("dsa", "dsa-arrays");
    });
    expect(result.current.getTopicProgress("dsa", "dsa-arrays").status).toBe("completed");
    expect(result.current.getSubjectSummary("dsa", 4)).toEqual({
      subjectSlug: "dsa",
      totalTopics: 4,
      completedCount: 1,
      inProgressCount: 0,
      bookmarkedCount: 1,
      completionPercent: 25,
    });
  });

  it("rolls back optimistic updates when Supabase upsert returns a real error", async () => {
    mockGetSupabaseClient.mockReturnValue({
      from: () => ({
        select: () => ({
          eq: async () => ({ data: [], error: null }),
        }),
        upsert: () => ({
          select: () => ({
            single: async () => ({ data: null, error: { code: "42501", message: "RLS denied" } }),
          }),
        }),
      }),
    });

    const { result } = renderHook(() => useStudyProgress(), {
      wrapper: makeAuthWrapper("student-2"),
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    expect(result.current.storageMode).toBe("supabase");

    await act(async () => {
      await result.current.toggleBookmark("os", "os-processes");
    });

    expect(result.current.getTopicProgress("os", "os-processes").is_bookmarked).toBe(false);
    expect(result.current.error).toMatch(/RLS denied/i);
  });
});
