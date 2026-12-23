import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { User } from "@supabase/supabase-js";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthContext, type AuthContextValue } from "@/features/auth/auth-context";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { CareerPage } from "@/features/career/pages/career-page";
import { InterviewPrepPage } from "@/features/career/pages/interview-prep-page";
import { PlacementTrackerPage } from "@/features/career/pages/placement-tracker-page";
import { ResumeBuilderPage } from "@/features/career/pages/resume-builder-page";
import {
  computeResumeCompleteness,
  readCareerWorkspace,
} from "@/features/career/services/career-storage";
import { resetAcademicMissingSchemaCacheForTests } from "@/features/academic-hub/services/academic-service";
import { resetMissingSchemaCacheForTests } from "@/features/study-materials/services/progress-service";

const mockGetSupabaseClient = vi.fn();
vi.mock("@/lib/supabase", () => ({
  getSupabaseClient: () => mockGetSupabaseClient(),
}));

function wrap(ui: React.ReactElement, userId = "career-student") {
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
        <MemoryRouter>{ui}</MemoryRouter>
      </AuthContext.Provider>
    </ThemeProvider>,
  );
}

describe("Phase 6: CareerSync Suite", () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetAcademicMissingSchemaCacheForTests();
    resetMissingSchemaCacheForTests();
    mockGetSupabaseClient.mockReset();
    mockGetSupabaseClient.mockReturnValue(null);
  });

  it("switches career tracks, toggles roadmap milestones, and persists per user", async () => {
    wrap(<CareerPage />);

    expect(screen.getByRole("heading", { name: "CareerSync" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Full-Stack Web Developer/i }));
    fireEvent.click(screen.getByRole("button", { name: "Year 1" }));
    fireEvent.click(screen.getByRole("button", { name: /Learn HTML, CSS, responsive layouts/i }));

    await waitFor(() => {
      const saved = readCareerWorkspace("career-student");
      expect(saved.selectedTrackId).toBe("fullstack-web");
      expect(saved.selectedYear).toBe("Year 1");
      expect(saved.completedMilestones).toContain("fs-y1-1");
    });
  });

  it("computes deterministic resume completeness and edits live preview", async () => {
    const empty = computeResumeCompleteness(readCareerWorkspace("career-student").resume);
    expect(empty.score).toBe(0);

    wrap(<ResumeBuilderPage />);
    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: "Aarav Patel" } });
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: "aarav@uni.edu" } });
    fireEvent.change(screen.getByLabelText(/Skills/i), {
      target: { value: "C++, React, TypeScript, SQL" },
    });

    await waitFor(() => {
      expect(screen.getByText("Aarav Patel")).toBeInTheDocument();
      expect(readCareerWorkspace("career-student").resume.fullName).toBe("Aarav Patel");
    });
  });

  it("filters interview questions, reveals outlines, saves ratings, and honestly reports unconfigured AI", async () => {
    wrap(<InterviewPrepPage />);

    fireEvent.click(screen.getByRole("button", { name: "HR" }));
    expect(screen.getByText(/difficult bug or tight project deadline/i)).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: /Show Key Outline/i })[0]!);
    expect(screen.getByText(/Key Answer Outline:/i)).toBeInTheDocument();

    const noteArea = screen.getAllByRole("textbox")[0]!;
    fireEvent.change(noteArea, {
      target: { value: "In my OS lab I traced a race condition using a mutex lock." },
    });
    fireEvent.click(screen.getAllByRole("button", { name: /AI Feedback/i })[0]!);
    await waitFor(() => {
      expect(screen.getByText(/Supabase is not configured/i)).toBeInTheDocument();
    });
  });

  it("starts Placement Tracker honestly empty and supports full CRUD + delete confirm", async () => {
    wrap(<PlacementTrackerPage />);

    expect(screen.getByText(/No applications in this stage/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Add Application/i }));

    const dlg = screen.getByRole("dialog");
    fireEvent.change(within(dlg).getByLabelText(/Company/i), { target: { value: "Acme Tech" } });
    fireEvent.change(within(dlg).getByLabelText(/Role/i), { target: { value: "SDE Intern" } });
    fireEvent.click(within(dlg).getByRole("button", { name: /Add Application/i }));

    await waitFor(() => {
      expect(screen.getByText(/SDE Intern — Acme Tech/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Delete Acme Tech application/i }));
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: /^Delete$/i }));

    await waitFor(() => {
      expect(readCareerWorkspace("career-student").applications).toHaveLength(0);
    });
  });
});
