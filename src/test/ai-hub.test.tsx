import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { User } from "@supabase/supabase-js";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthContext, type AuthContextValue } from "@/features/auth/auth-context";
import { ThemeProvider } from "@/components/layout/theme-provider";
import {
  analyzeAcademicRisks,
  buildAdaptiveStudyPlan,
  computeStudyDna,
  generateLearningRecommendations,
} from "@/features/ai-hub/lib/local-intelligence";
import { AILearningHubPage } from "@/features/ai-hub/pages/ai-learning-hub-page";
import { invokeAIAssistant, parseQuizJson } from "@/features/ai-hub/services/ai-service";
import type { AcademicHubSnapshot } from "@/features/academic-hub/types";
import { resetAcademicMissingSchemaCacheForTests } from "@/features/academic-hub/services/academic-service";
import { resetMissingSchemaCacheForTests } from "@/features/study-materials/services/progress-service";

const mockGetSupabaseClient = vi.fn();

vi.mock("@/lib/supabase", () => ({
  getSupabaseClient: () => mockGetSupabaseClient(),
}));

const SAMPLE_ACADEMICS: AcademicHubSnapshot = {
  grading_scale: "10-point",
  semesters: [{ id: "s1", name: "Sem 3", term_number: 3, is_current: true }],
  courses: [
    {
      id: "c1",
      semester_id: "s1",
      code: "CS301",
      title: "Operating Systems",
      credits: 4,
      grade_point: 5.5,
      letter_grade: "C",
      classes_held: 20,
      classes_attended: 12,
      target_attendance_pct: 75,
      accent: "teal",
    },
  ],
  assessments: [
    {
      id: "a1",
      semester_id: "s1",
      course_id: "c1",
      title: "Deadlock Lab",
      kind: "assignment",
      due_date: "2020-01-01",
      priority: "high",
      status: "pending",
    },
  ],
};

function renderAiHub() {
  const authValue: AuthContextValue = {
    configured: false,
    loading: false,
    session: null,
    user: { id: "ai-student", email: "ai-student@example.edu" } as User,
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
        <MemoryRouter initialEntries={["/ai"]}>
          <AILearningHubPage />
        </MemoryRouter>
      </AuthContext.Provider>
    </ThemeProvider>,
  );
}

describe("Phase 5: AI Learning Hub", () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetAcademicMissingSchemaCacheForTests();
    resetMissingSchemaCacheForTests();
    mockGetSupabaseClient.mockReset();
    mockGetSupabaseClient.mockReturnValue(null);
  });

  it("computes deterministic planner, Study DNA, risks, and recommendations honestly", () => {
    const progress = {
      "os-processes": {
        subject_slug: "os" as const,
        topic_id: "os-processes",
        status: "completed" as const,
        is_bookmarked: true,
      },
    };

    const plan = buildAdaptiveStudyPlan(SAMPLE_ACADEMICS, progress, 12);
    expect(plan.length).toBeGreaterThanOrEqual(2);
    expect(plan[0]?.focus).toMatch(/Deadlock Lab/i);

    const dna = computeStudyDna(SAMPLE_ACADEMICS, progress);
    expect(dna.totalCompletedTopics).toBe(1);
    expect(dna.attendanceDiscipline).toBe(60);
    expect(dna.subjectChartData).toHaveLength(5);

    const risks = analyzeAcademicRisks(SAMPLE_ACADEMICS);
    expect(risks.some((r) => r.category === "Attendance" && r.severity === "high")).toBe(true);
    expect(risks.some((r) => r.category === "Deadlines" && r.severity === "high")).toBe(true);
    expect(risks.some((r) => r.category === "Grades")).toBe(true);

    const recs = generateLearningRecommendations(SAMPLE_ACADEMICS, progress);
    expect(recs[0]?.subjectSlug).toBe("os");
  });

  it("returns honest not_configured status when Supabase or Edge Function is unavailable", async () => {
    const unconfigured = await invokeAIAssistant({
      feature: "study_assistant",
      prompt: "Explain paging",
    });
    expect(unconfigured.status).toBe("not_configured");

    mockGetSupabaseClient.mockReturnValue({
      functions: {
        invoke: vi.fn(async () => ({
          data: { code: "AI_NOT_CONFIGURED", error: "GEMINI_API_KEY is missing." },
          error: null,
        })),
      },
    });
    const missingKey = await invokeAIAssistant({
      feature: "study_assistant",
      prompt: "Explain paging",
    });
    expect(missingKey.status).toBe("not_configured");
  });

  it("parses valid quiz JSON (including fenced markdown) and rejects invalid payloads", () => {
    const parsed = parseQuizJson(
      '```json\n{"questions":[{"question":"What is FIFO?","options":["First in first out","Last in"],"answerIndex":0,"explanation":"Queue ordering."}]}\n```',
    );
    expect(parsed).toHaveLength(1);
    expect(parsed?.[0]?.answerIndex).toBe(0);
    expect(parseQuizJson("not valid json")).toBeNull();
  });

  it("renders all six AI Hub tabs and honestly shows unconfigured status on submit", async () => {
    renderAiHub();

    expect(screen.getByRole("heading", { name: "AI Learning Hub" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Study Assistant/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Notes-to-Quiz/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Adaptive Planner/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Study DNA/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Risk Predictor/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Recommendations/i })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Your Study Question/i), {
      target: { value: "Explain virtual memory" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Ask Gemini AI/i }));

    await waitFor(() => {
      expect(screen.getByText(/Live Gemini AI Not Configured Yet/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("tab", { name: /Adaptive Planner/i }));
    expect(screen.getByText(/Live Deterministic/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Risk Predictor/i }));
    expect(screen.getByText(/Transparent Rules/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Recommendations/i }));
    expect(screen.getAllByText(/Open study materials/i).length).toBeGreaterThanOrEqual(1);
  });
});
