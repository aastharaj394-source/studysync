import { beforeEach, describe, expect, it, vi } from "vitest";
import type { StudyTopic, TopicProgressMap } from "@/features/study-materials/types";
import {
  DEFAULT_MATERIALS_FILTER,
  filterStudyTopics,
} from "@/features/study-materials/hooks/use-materials-filter";

const mockGetSupabaseClient = vi.fn();

vi.mock("@/lib/supabase", () => ({
  getSupabaseClient: () => mockGetSupabaseClient(),
}));

import {
  clearLocalStudyProgress,
  computeSubjectProgress,
  fetchAllStudyProgress,
  readLocalStudyProgress,
  resetMissingSchemaCacheForTests,
  upsertStudyProgress,
  writeLocalStudyProgress,
} from "@/features/study-materials/services/progress-service";

const SAMPLE_TOPICS: readonly StudyTopic[] = [
  {
    id: "dsa-arrays",
    slug: "arrays",
    subjectSlug: "dsa",
    unitId: "dsa-u1",
    unitNumber: 1,
    unitTitle: "Foundations",
    title: "Arrays & Big-O",
    summary: "Contiguous memory and time complexity basics.",
    difficulty: "Beginner",
    estimatedMinutes: 10,
    tags: ["complexity", "memory"],
    blocks: [],
    resources: [],
  },
  {
    id: "os-deadlocks",
    slug: "deadlocks",
    subjectSlug: "os",
    unitId: "os-u3",
    unitNumber: 3,
    unitTitle: "Concurrency",
    title: "Deadlocks & Avoidance",
    summary: "Coffman conditions and Banker's algorithm.",
    difficulty: "Intermediate",
    estimatedMinutes: 14,
    tags: ["mutex", "concurrency"],
    blocks: [],
    resources: [],
  },
  {
    id: "cpp-raii",
    slug: "raii",
    subjectSlug: "cpp",
    unitId: "cpp-u3",
    unitNumber: 3,
    unitTitle: "OOP",
    title: "RAII & Smart Pointers",
    summary: "Automatic lifetime management in modern C++.",
    difficulty: "Advanced",
    estimatedMinutes: 15,
    tags: ["memory", "unique_ptr"],
    blocks: [],
    resources: [],
  },
];

describe("Study Materials progress service", () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetMissingSchemaCacheForTests();
    mockGetSupabaseClient.mockReset();
    mockGetSupabaseClient.mockReturnValue(null);
  });

  it("isolates localStorage progress per user and ignores corrupt JSON", () => {
    writeLocalStudyProgress("user-a", {
      "dsa-arrays": {
        subject_slug: "dsa",
        topic_id: "dsa-arrays",
        status: "completed",
        is_bookmarked: true,
      },
    });

    expect(readLocalStudyProgress("user-a")["dsa-arrays"]?.is_bookmarked).toBe(true);
    expect(readLocalStudyProgress("user-b")).toEqual({});

    window.localStorage.setItem("studysync-study-progress:user-c", "{corrupt-json");
    expect(readLocalStudyProgress("user-c")).toEqual({});

    window.localStorage.setItem(
      "studysync-study-progress:user-d",
      JSON.stringify({ bad: { wrong_shape: 123 } }),
    );
    expect(readLocalStudyProgress("user-d")).toEqual({});

    clearLocalStudyProgress("user-a");
    expect(readLocalStudyProgress("user-a")).toEqual({});
  });

  it("falls back honestly to local_fallback when Supabase table is missing", async () => {
    mockGetSupabaseClient.mockReturnValue({
      from: () => ({
        select: () => ({
          eq: async () => ({
            data: null,
            error: { code: "PGRST205", message: "Could not find the table" },
          }),
        }),
      }),
    });

    const result = await fetchAllStudyProgress("user-a");
    expect(result.mode).toBe("local_fallback");
    expect(result.notice).toMatch(/saved locally in this browser/i);

    const saved = await upsertStudyProgress(
      "user-a",
      {
        subject_slug: "dsa",
        topic_id: "dsa-arrays",
        status: "completed",
        is_bookmarked: true,
      },
      "local_fallback",
    );
    expect(saved.mode).toBe("local_fallback");
    expect(saved.record.completed_at).toBeTruthy();
    expect(readLocalStudyProgress("user-a")["dsa-arrays"]?.status).toBe("completed");
  });

  it("uses Supabase rows when remote table exists", async () => {
    const row = {
      subject_slug: "os",
      topic_id: "os-deadlocks",
      status: "in_progress",
      is_bookmarked: true,
      last_viewed_at: "2026-12-23T08:00:00.000Z",
      completed_at: null,
      updated_at: "2026-12-23T08:00:00.000Z",
    };

    mockGetSupabaseClient.mockReturnValue({
      from: () => ({
        select: () => ({
          eq: async () => ({ data: [row], error: null }),
        }),
        upsert: () => ({
          select: () => ({
            single: async () => ({ data: { ...row, status: "completed" }, error: null }),
          }),
        }),
      }),
    });

    const loaded = await fetchAllStudyProgress("user-a");
    expect(loaded.mode).toBe("supabase");
    expect(loaded.notice).toBeNull();
    expect(loaded.records["os-deadlocks"]?.is_bookmarked).toBe(true);

    const saved = await upsertStudyProgress(
      "user-a",
      {
        subject_slug: "os",
        topic_id: "os-deadlocks",
        status: "completed",
        is_bookmarked: true,
      },
      "supabase",
    );
    expect(saved.mode).toBe("supabase");
    expect(saved.record.status).toBe("completed");
  });

  it("computes subject progress rollups accurately", () => {
    const map: TopicProgressMap = {
      "dsa-1": { subject_slug: "dsa", topic_id: "dsa-1", status: "completed", is_bookmarked: true },
      "dsa-2": {
        subject_slug: "dsa",
        topic_id: "dsa-2",
        status: "in_progress",
        is_bookmarked: false,
      },
      "os-1": { subject_slug: "os", topic_id: "os-1", status: "completed", is_bookmarked: true },
    };

    expect(computeSubjectProgress("dsa", 4, map)).toEqual({
      subjectSlug: "dsa",
      totalTopics: 4,
      completedCount: 1,
      inProgressCount: 1,
      bookmarkedCount: 1,
      completionPercent: 25,
    });

    expect(computeSubjectProgress("c", 0, map).completionPercent).toBe(0);
  });
});

describe("filterStudyTopics", () => {
  const progress: TopicProgressMap = {
    "dsa-arrays": {
      subject_slug: "dsa",
      topic_id: "dsa-arrays",
      status: "completed",
      is_bookmarked: true,
    },
    "os-deadlocks": {
      subject_slug: "os",
      topic_id: "os-deadlocks",
      status: "in_progress",
      is_bookmarked: false,
    },
  };

  it("filters by query, subject, difficulty, status, and bookmarks", () => {
    expect(filterStudyTopics(SAMPLE_TOPICS, DEFAULT_MATERIALS_FILTER, progress)).toHaveLength(3);

    expect(
      filterStudyTopics(SAMPLE_TOPICS, { ...DEFAULT_MATERIALS_FILTER, query: "memory" }, progress),
    ).toHaveLength(2);

    expect(
      filterStudyTopics(
        SAMPLE_TOPICS,
        { ...DEFAULT_MATERIALS_FILTER, subjectSlug: "os" },
        progress,
      ).map((t) => t.id),
    ).toEqual(["os-deadlocks"]);

    expect(
      filterStudyTopics(
        SAMPLE_TOPICS,
        { ...DEFAULT_MATERIALS_FILTER, difficulty: "Advanced" },
        progress,
      ).map((t) => t.id),
    ).toEqual(["cpp-raii"]);

    expect(
      filterStudyTopics(
        SAMPLE_TOPICS,
        { ...DEFAULT_MATERIALS_FILTER, status: "completed" },
        progress,
      ).map((t) => t.id),
    ).toEqual(["dsa-arrays"]);

    expect(
      filterStudyTopics(
        SAMPLE_TOPICS,
        { ...DEFAULT_MATERIALS_FILTER, bookmarkedOnly: true },
        progress,
      ).map((t) => t.id),
    ).toEqual(["dsa-arrays"]);
  });
});
