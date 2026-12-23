import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { User } from "@supabase/supabase-js";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { findNavItemByPath } from "@/config/navigation";
import { AuthContext, type AuthContextValue } from "@/features/auth/auth-context";
import { NoteBlockRenderer } from "@/features/study-materials/components/note-block-renderer";
import { StudyMaterialsHomePage } from "@/features/study-materials/pages/study-materials-home-page";
import { SubjectDetailPage } from "@/features/study-materials/pages/subject-detail-page";
import { TopicReaderPage } from "@/features/study-materials/pages/topic-reader-page";
import { readLocalStudyProgress } from "@/features/study-materials/services/progress-service";
import type { ContentBlock } from "@/features/study-materials/types";

const mockGetSupabaseClient = vi.fn();

vi.mock("@/lib/supabase", () => ({
  getSupabaseClient: () => mockGetSupabaseClient(),
}));

function makeAuthValue(userId = "qa-student"): AuthContextValue {
  return {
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
}

function renderWithRoutes(initialPath: string, userId = "qa-student") {
  return render(
    <AuthContext.Provider value={makeAuthValue(userId)}>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/resources" element={<StudyMaterialsHomePage />} />
          <Route path="/resources/:subjectSlug" element={<SubjectDetailPage />} />
          <Route path="/resources/:subjectSlug/:topicSlug" element={<TopicReaderPage />} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe("Phase 3C: Study Materials UI & Routing", () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockGetSupabaseClient.mockReset();
    mockGetSupabaseClient.mockReturnValue(null);
  });

  it("matches nested Study Materials routes to the Resources sidebar item", () => {
    expect(findNavItemByPath("/resources")?.label).toBe("Resources");
    expect(findNavItemByPath("/resources/dsa")?.label).toBe("Resources");
    expect(findNavItemByPath("/resources/dsa/big-o-complexity")?.label).toBe("Resources");
  });

  it("renders the Study Materials hub with all five subjects and working filters", async () => {
    renderWithRoutes("/resources");

    expect(screen.getByRole("heading", { name: "Study Materials" })).toBeInTheDocument();
    expect(screen.getByText(/saved locally in this browser/i)).toBeInTheDocument();

    // All 5 subject cards render immediately from lightweight metadata
    expect(
      screen.getByRole("heading", { name: "Data Structures and Algorithms" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Object-Oriented Programming and Design" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Operating Systems" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "C Programming" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "C++ Programming" })).toBeInTheDocument();

    // Wait for async topic index load for global search
    await waitFor(() => {
      expect(screen.getByText(/Showing/i).textContent).toMatch(/66/);
    });

    // Global search narrows topics across all 5 subjects
    const searchInput = screen.getByRole("searchbox", { name: /search study materials/i });
    fireEvent.change(searchInput, { target: { value: "deadlock" } });
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: /Semaphores & Deadlock Prevention/i }),
      ).toBeInTheDocument();
    });

    // Bookmark the topic and verify Bookmarked-only filter keeps it visible
    const bookmarkBtn = screen.getByRole("button", {
      name: /Bookmark "Semaphores & Deadlock Prevention"/i,
    });
    fireEvent.click(bookmarkBtn);

    await waitFor(() => {
      expect(readLocalStudyProgress("qa-student")["os-semaphores-deadlocks"]?.is_bookmarked).toBe(
        true,
      );
    });

    fireEvent.click(screen.getByRole("button", { name: /Clear search query/i }));
    fireEvent.click(screen.getByRole("button", { name: /^Bookmarked$/i }));
    const browseSection = document.getElementById("browse-all-topics");
    expect(browseSection).not.toBeNull();
    expect(
      within(browseSection!).getByRole("heading", { name: /Semaphores & Deadlock Prevention/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Showing/i).textContent).toMatch(/1 of 66/);
    // Also appears in Continue Learning after being bookmarked/updated
    expect(screen.getByRole("heading", { name: /Continue Learning/i })).toBeInTheDocument();

    // Difficulty filter empty state + reset
    fireEvent.change(screen.getByRole("combobox", { name: /filter by difficulty/i }), {
      target: { value: "Beginner" },
    });
    expect(screen.getByText(/No matching topics found/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Clear all filters/i }));
    await waitFor(() => {
      expect(screen.getByText(/Showing/i).textContent).toMatch(/66/);
    });
  });

  it("renders all five subject detail pages with expandable units", async () => {
    const cases: Array<{ slug: string; title: string }> = [
      { slug: "dsa", title: "Data Structures and Algorithms" },
      { slug: "oopd", title: "Object-Oriented Programming and Design" },
      { slug: "os", title: "Operating Systems" },
      { slug: "c", title: "C Programming" },
      { slug: "cpp", title: "C++ Programming" },
    ];

    for (const item of cases) {
      const { unmount } = renderWithRoutes(`/resources/${item.slug}`);
      await waitFor(() => {
        expect(screen.getByRole("heading", { name: item.title })).toBeInTheDocument();
      });
      expect(screen.getAllByText("Unit 1").length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText("Unit 2")).toBeInTheDocument();
      expect(screen.getByText("Unit 3")).toBeInTheDocument();
      expect(screen.getByText("Unit 4")).toBeInTheDocument();
      expect(screen.getByText(/Free External Learning Resources/i)).toBeInTheDocument();
      unmount();
    }
  });

  it("expands/collapses units and handles invalid subject and topic routes gracefully", async () => {
    const { unmount } = renderWithRoutes("/resources/os");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Operating Systems" })).toBeInTheDocument();
    });

    const expandAllBtn = screen.getByRole("button", { name: /Expand all units/i });
    fireEvent.click(expandAllBtn);
    expect(screen.getByRole("button", { name: /Collapse all units/i })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /File Systems, Inodes & Directories/i }),
    ).toBeInTheDocument();
    unmount();

    const badSubject = renderWithRoutes("/resources/nonexistent-subject");
    expect(screen.getByText(/Subject not found/i)).toBeInTheDocument();
    badSubject.unmount();

    const badTopic = renderWithRoutes("/resources/dsa/unknown-topic");
    await waitFor(() => {
      expect(screen.getByText(/Topic not found/i)).toBeInTheDocument();
    });
    badTopic.unmount();
  });

  it("supports topic reading, bookmark, mark complete, local persistence, and next/prev navigation", async () => {
    renderWithRoutes("/resources/dsa/big-o-complexity");

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Big-O, Time & Space Complexity" }),
      ).toBeInTheDocument();
    });

    // Reading progress bar and TOC exist
    expect(screen.getByRole("progressbar", { name: /reading progress/i })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: /table of contents/i })).toBeInTheDocument();
    expect(screen.getByText(/Related Free Resources/i)).toBeInTheDocument();

    // Mark as complete & bookmark
    const header = screen.getByRole("banner");
    fireEvent.click(within(header).getByRole("button", { name: /^Bookmark$/i }));
    fireEvent.click(within(header).getByRole("button", { name: /Mark as Complete/i }));

    await waitFor(() => {
      const saved = readLocalStudyProgress("qa-student")["dsa-big-o"];
      expect(saved?.is_bookmarked).toBe(true);
      expect(saved?.status).toBe("completed");
    });

    // Navigate to Next topic
    fireEvent.click(screen.getByRole("link", { name: /Next topic/i }));
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /Arrays & Dynamic Arrays/i })).toBeInTheDocument();
    });

    // Navigate back to Previous topic and confirm completion persisted
    fireEvent.click(screen.getByRole("link", { name: /Previous topic/i }));
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Big-O, Time & Space Complexity" }),
      ).toBeInTheDocument();
    });
    expect(
      within(screen.getByRole("banner")).getByRole("button", { name: /Completed/i }),
    ).toBeInTheDocument();
  });

  it("renders every ContentBlock type safely without interpreting raw HTML", () => {
    const blocks: ContentBlock[] = [
      { type: "heading", level: 2, text: "Section Heading" },
      { type: "paragraph", text: "Use `const` and **safe** text <script>alert(1)</script>." },
      { type: "bullets", title: "Bullet Title", items: ["First `item`", "Second item"] },
      { type: "code", language: "c", code: "int x = 1;", caption: "Demo snippet" },
      { type: "tip", tone: "warning", title: "Be Careful", text: "Avoid raw HTML." },
      { type: "example", title: "Real World", scenario: "Scenario text", explanation: "Why." },
      {
        type: "table",
        caption: "Sample Table",
        headers: ["Col A", "Col B"],
        rows: [["Val 1", "Val 2"]],
      },
    ];

    const { container } = render(<NoteBlockRenderer blocks={blocks} />);

    expect(screen.getByRole("heading", { name: "Section Heading" })).toBeInTheDocument();
    expect(screen.getByText(/<script>alert\(1\)<\/script>/i)).toBeInTheDocument();
    expect(container.querySelector("script")).toBeNull();
    expect(screen.getByText("Bullet Title")).toBeInTheDocument();
    expect(screen.getByText("int x = 1;")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /copy code example/i })).toBeInTheDocument();
    expect(screen.getByText("Be Careful")).toBeInTheDocument();
    expect(screen.getByText("Real World")).toBeInTheDocument();
    expect(screen.getByText("Sample Table")).toBeInTheDocument();
  });
});
