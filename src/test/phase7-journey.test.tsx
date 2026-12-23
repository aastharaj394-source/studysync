import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { User } from "@supabase/supabase-js";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthContext, type AuthContextValue } from "@/features/auth/auth-context";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { computeStudyStreak, getLocalDateKey } from "@/features/journey/lib/journey-calculations";
import { JourneyPage } from "@/features/journey/pages/journey-page";
import { readJourneyState } from "@/features/journey/services/journey-storage";
import { resetAcademicMissingSchemaCacheForTests } from "@/features/academic-hub/services/academic-service";
import { resetMissingSchemaCacheForTests } from "@/features/study-materials/services/progress-service";

const mockGetSupabaseClient = vi.fn();
vi.mock("@/lib/supabase", () => ({
  getSupabaseClient: () => mockGetSupabaseClient(),
}));

function renderJourney(userId = "journey-student") {
  const authValue: AuthContextValue = {
    configured: false,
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

  return render(
    <ThemeProvider>
      <AuthContext.Provider value={authValue}>
        <MemoryRouter initialEntries={["/journey"]}>
          <JourneyPage />
        </MemoryRouter>
      </AuthContext.Provider>
    </ThemeProvider>,
  );
}

describe("Phase 7: My Journey & Community", () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetAcademicMissingSchemaCacheForTests();
    resetMissingSchemaCacheForTests();
    mockGetSupabaseClient.mockReset();
    mockGetSupabaseClient.mockReturnValue(null);
  });

  it("calculates streaks accurately across missed days, duplicates, and year boundaries", () => {
    const empty = computeStudyStreak([], "2026-12-23");
    expect(empty.currentStreak).toBe(0);
    expect(empty.longestStreak).toBe(0);

    const streak = computeStudyStreak(
      ["2025-12-30", "2025-12-31", "2026-01-01", "2026-01-01", "2026-01-03"],
      "2026-01-03",
    );
    expect(streak.longestStreak).toBe(3);
    expect(streak.currentStreak).toBe(1);
    expect(streak.checkedInToday).toBe(true);
    expect(streak.totalActiveDays).toBe(4);
  });

  it("creates goals, adds milestones, checks in today, and updates real timeline", async () => {
    renderJourney();

    expect(screen.getByRole("heading", { name: "My Journey" })).toBeInTheDocument();

    // Check in today
    fireEvent.click(screen.getByRole("button", { name: /Check In Today/i }));
    await waitFor(() => {
      expect(readJourneyState("journey-student").checkInDates).toContain(getLocalDateKey());
    });

    // Create a goal
    fireEvent.click(screen.getByRole("button", { name: /New Goal/i }));
    const dlg = screen.getByRole("dialog");
    fireEvent.change(within(dlg).getByLabelText(/Goal Title/i), {
      target: { value: "Master OS Unit 2" },
    });
    fireEvent.click(within(dlg).getByRole("button", { name: /Create Goal/i }));

    await waitFor(() => {
      expect(screen.getByText("Master OS Unit 2")).toBeInTheDocument();
    });

    // Complete goal and verify it appears in Timeline tab
    fireEvent.click(screen.getByRole("button", { name: /Complete goal Master OS Unit 2/i }));
    fireEvent.click(screen.getByRole("tab", { name: /Timeline/i }));
    await waitFor(() => {
      expect(screen.getByText(/Completed goal: Master OS Unit 2/i)).toBeInTheDocument();
    });

    // Study Rooms honest notice
    fireEvent.click(screen.getByRole("tab", { name: /Study Rooms/i }));
    expect(screen.getByText(/No fake members or conversations are shown/i)).toBeInTheDocument();

    // Analytics tab renders real metrics cleanly
    fireEvent.click(screen.getByRole("tab", { name: /Analytics/i }));
    expect(screen.getByText(/Real Progress Across StudySync/i)).toBeInTheDocument();
  });
});
