import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { User } from "@supabase/supabase-js";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthContext, type AuthContextValue } from "@/features/auth/auth-context";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { AcademicHubPage } from "@/features/academic-hub/pages/academic-hub-page";
import {
  readLocalAcademicSnapshot,
  resetAcademicMissingSchemaCacheForTests,
  writeLocalAcademicSnapshot,
} from "@/features/academic-hub/services/academic-service";

const mockGetSupabaseClient = vi.fn();

vi.mock("@/lib/supabase", () => ({
  getSupabaseClient: () => mockGetSupabaseClient(),
}));

function renderAcademicHub(userId = "acad-student") {
  const authValue: AuthContextValue = {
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

  return render(
    <ThemeProvider>
      <AuthContext.Provider value={authValue}>
        <MemoryRouter initialEntries={["/academics"]}>
          <AcademicHubPage />
        </MemoryRouter>
      </AuthContext.Provider>
    </ThemeProvider>,
  );
}

describe("Phase 4B: Academic Hub UI", () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetAcademicMissingSchemaCacheForTests();
    mockGetSupabaseClient.mockReset();
    mockGetSupabaseClient.mockReturnValue(null);
  });

  it("renders honest empty state and local fallback banner for new students", async () => {
    renderAcademicHub();

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Academic Hub" })).toBeInTheDocument();
    });
    expect(screen.getByText(/saved locally in this browser/i)).toBeInTheDocument();
    expect(screen.getByText(/Set up your first semester/i)).toBeInTheDocument();
  });

  it("creates a semester, adds a course, logs attendance, and confirms destructive delete", async () => {
    renderAcademicHub("crud-student");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Academic Hub" })).toBeInTheDocument();
    });

    // Add Semester
    fireEvent.click(screen.getByRole("button", { name: /^Semester$/i }));
    const semDialog = screen.getByRole("dialog");
    fireEvent.change(within(semDialog).getByLabelText(/Semester Name/i), {
      target: { value: "Semester 3" },
    });
    fireEvent.click(within(semDialog).getByRole("button", { name: /Add Semester/i }));

    await waitFor(() => {
      expect(readLocalAcademicSnapshot("crud-student").semesters).toHaveLength(1);
    });

    // Add Course with 60% attendance (6/10, target 75%)
    fireEvent.click(screen.getByRole("button", { name: /^Course$/i }));
    const courseDialog = screen.getByRole("dialog");
    fireEvent.change(within(courseDialog).getByLabelText(/Course Code/i), {
      target: { value: "CS301" },
    });
    fireEvent.change(within(courseDialog).getByLabelText(/Course Title/i), {
      target: { value: "Operating Systems" },
    });
    fireEvent.change(within(courseDialog).getByLabelText(/Credits/i), {
      target: { value: "4" },
    });
    fireEvent.change(within(courseDialog).getByLabelText(/Attended/i), {
      target: { value: "6" },
    });
    fireEvent.change(within(courseDialog).getByLabelText(/Classes Held/i), {
      target: { value: "10" },
    });
    fireEvent.change(within(courseDialog).getByLabelText(/Grade \(10-point\)/i), {
      target: { value: "A+" },
    });
    fireEvent.click(within(courseDialog).getByRole("button", { name: /Add Course/i }));

    // Risk alert banner appears because 6/10 = 60% < 75%
    await waitFor(() => {
      expect(screen.getByText(/below minimum attendance target/i)).toBeInTheDocument();
    });

    // Switch to Courses & Attendance tab
    fireEvent.click(screen.getByRole("tab", { name: /Courses & Attendance/i }));
    expect(screen.getByRole("heading", { name: "Operating Systems" })).toBeInTheDocument();
    expect(screen.getByText(/Attend next/i)).toBeInTheDocument();

    // Record Present (becomes 7/11 = 63.64%)
    fireEvent.click(screen.getByRole("button", { name: /Mark present for Operating Systems/i }));
    await waitFor(() => {
      const course = readLocalAcademicSnapshot("crud-student").courses[0];
      expect(course?.classes_attended).toBe(7);
      expect(course?.classes_held).toBe(11);
    });

    // Confirm delete dialog required before deletion
    fireEvent.click(screen.getByRole("button", { name: /Delete Operating Systems/i }));
    const confirmDialog = screen.getByRole("dialog");
    expect(within(confirmDialog).getByText(/This action cannot be undone/i)).toBeInTheDocument();
    fireEvent.click(within(confirmDialog).getByRole("button", { name: /^Delete$/i }));

    await waitFor(() => {
      expect(readLocalAcademicSnapshot("crud-student").courses).toHaveLength(0);
    });
  });

  it("supports assessments CRUD, filtering, completion toggle, and user isolation", async () => {
    writeLocalAcademicSnapshot("user-a", {
      grading_scale: "10-point",
      semesters: [
        { id: "s1", name: "Sem 1", term_number: 1, is_current: true, sgpa_override: null },
      ],
      courses: [
        {
          id: "c1",
          semester_id: "s1",
          code: "CS101",
          title: "C Programming",
          credits: 4,
          grade_point: 8,
          letter_grade: "A",
          classes_held: 10,
          classes_attended: 9,
          target_attendance_pct: 75,
          accent: "navy",
        },
      ],
      assessments: [
        {
          id: "a1",
          semester_id: "s1",
          course_id: "c1",
          title: "Pointer Lab",
          kind: "assignment",
          due_date: "2026-12-28",
          priority: "high",
          status: "pending",
        },
        {
          id: "a2",
          semester_id: "s1",
          course_id: "c1",
          title: "Final Exam",
          kind: "exam",
          due_date: "2027-01-10",
          priority: "high",
          status: "pending",
        },
      ],
    });

    // Confirm user-b cannot see user-a data
    const otherUser = renderAcademicHub("user-b");
    await waitFor(() => {
      expect(screen.getByText(/Set up your first semester/i)).toBeInTheDocument();
    });
    otherUser.unmount();

    // Verify user-a sees assessments & filtering works
    renderAcademicHub("user-a");
    await waitFor(() => {
      expect(screen.getByText("Pointer Lab")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("tab", { name: /Assignments & Exams/i }));
    fireEvent.change(screen.getByRole("combobox", { name: /filter by assessment category/i }), {
      target: { value: "exam" },
    });
    expect(screen.getByText("Final Exam")).toBeInTheDocument();
    expect(screen.queryByText("Pointer Lab")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Mark "Final Exam" as completed/i }));
    await waitFor(() => {
      const updated = readLocalAcademicSnapshot("user-a").assessments.find((a) => a.id === "a2");
      expect(updated?.status).toBe("completed");
    });

    // Verify GPA calculator tab + scale toggle + inline grade change
    fireEvent.click(screen.getByRole("tab", { name: /GPA Calculator/i }));
    expect(screen.getAllByText("8.00").length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole("button", { name: "4.0" }));
    expect(readLocalAcademicSnapshot("user-a").grading_scale).toBe("4-point");

    fireEvent.change(screen.getByRole("combobox", { name: /Grade for C Programming/i }), {
      target: { value: "A" },
    });
    await waitFor(() => {
      expect(readLocalAcademicSnapshot("user-a").courses[0]?.grade_point).toBe(4);
    });
  });
});
