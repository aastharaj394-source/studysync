import { useCallback, useMemo, useState } from "react";
import type {
  DifficultyLevel,
  StudyMaterialsFilterState,
  StudyTopic,
  SubjectSlug,
  TopicProgressMap,
  TopicStatus,
} from "@/features/study-materials/types";

export const DEFAULT_MATERIALS_FILTER: StudyMaterialsFilterState = {
  query: "",
  subjectSlug: "all",
  difficulty: "all",
  status: "all",
  bookmarkedOnly: false,
};

export function filterStudyTopics(
  topics: readonly StudyTopic[],
  filters: StudyMaterialsFilterState,
  progressMap: TopicProgressMap,
): StudyTopic[] {
  const normalizedQuery = filters.query.trim().toLowerCase();

  return topics.filter((topic) => {
    if (filters.subjectSlug !== "all" && topic.subjectSlug !== filters.subjectSlug) {
      return false;
    }

    if (filters.difficulty !== "all" && topic.difficulty !== filters.difficulty) {
      return false;
    }

    const record = progressMap[topic.id];
    const currentStatus: TopicStatus = record?.status ?? "not_started";
    const isBookmarked = Boolean(record?.is_bookmarked);

    if (filters.bookmarkedOnly && !isBookmarked) {
      return false;
    }

    if (filters.status !== "all" && currentStatus !== filters.status) {
      return false;
    }

    if (normalizedQuery) {
      const searchable = [
        topic.title,
        topic.summary,
        topic.unitTitle,
        topic.subjectSlug,
        ...topic.tags,
      ]
        .join(" ")
        .toLowerCase();

      if (!searchable.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });
}

export function useMaterialsFilter(
  topics: readonly StudyTopic[],
  progressMap: TopicProgressMap,
  initialSubject: SubjectSlug | "all" = "all",
) {
  const [filters, setFilters] = useState<StudyMaterialsFilterState>({
    ...DEFAULT_MATERIALS_FILTER,
    subjectSlug: initialSubject,
  });

  const filteredTopics = useMemo(
    () => filterStudyTopics(topics, filters, progressMap),
    [topics, filters, progressMap],
  );

  const hasActiveFilters = useMemo(
    () =>
      Boolean(
        filters.query.trim() ||
        filters.subjectSlug !== initialSubject ||
        filters.difficulty !== "all" ||
        filters.status !== "all" ||
        filters.bookmarkedOnly,
      ),
    [filters, initialSubject],
  );

  const setQuery = useCallback((query: string) => {
    setFilters((prev) => ({ ...prev, query }));
  }, []);

  const setSubjectSlug = useCallback((subjectSlug: SubjectSlug | "all") => {
    setFilters((prev) => ({ ...prev, subjectSlug }));
  }, []);

  const setDifficulty = useCallback((difficulty: DifficultyLevel | "all") => {
    setFilters((prev) => ({ ...prev, difficulty }));
  }, []);

  const setStatus = useCallback((status: TopicStatus | "all") => {
    setFilters((prev) => ({ ...prev, status }));
  }, []);

  const toggleBookmarkedOnly = useCallback(() => {
    setFilters((prev) => ({ ...prev, bookmarkedOnly: !prev.bookmarkedOnly }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({ ...DEFAULT_MATERIALS_FILTER, subjectSlug: initialSubject });
  }, [initialSubject]);

  return {
    filters,
    filteredTopics,
    hasActiveFilters,
    setQuery,
    setSubjectSlug,
    setDifficulty,
    setStatus,
    toggleBookmarkedOnly,
    resetFilters,
  };
}
