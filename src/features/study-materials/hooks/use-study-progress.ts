import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/features/auth/use-auth";
import {
  computeSubjectProgress,
  createEmptyTopicProgress,
  fetchAllStudyProgress,
  upsertStudyProgress,
} from "@/features/study-materials/services/progress-service";
import type {
  ProgressStorageMode,
  SubjectProgressSummary,
  SubjectSlug,
  TopicProgressMap,
  TopicProgressRecord,
  TopicStatus,
} from "@/features/study-materials/types";

interface ProgressState {
  loadedForUserId: string | null;
  mode: ProgressStorageMode;
  records: TopicProgressMap;
  notice: string | null;
  error: string | null;
}

const EMPTY_PROGRESS_MAP: TopicProgressMap = {};

const INITIAL_STATE: ProgressState = {
  loadedForUserId: null,
  mode: "local_fallback",
  records: {},
  notice: null,
  error: null,
};

/**
 * Manages per-user Study Materials bookmarks and completion status.
 *
 * Uses Supabase `public.study_material_progress` when authenticated and
 * falls back transparently to per-user browser `localStorage` only when
 * Supabase is unconfigured or the table is absent.
 */
export function useStudyProgress() {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [state, setState] = useState<ProgressState>(INITIAL_STATE);
  const activeUserIdRef = useRef<string | null>(userId);
  const modeRef = useRef<ProgressStorageMode>("local_fallback");
  const recordsRef = useRef<TopicProgressMap>({});

  useEffect(() => {
    activeUserIdRef.current = userId;
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      activeUserIdRef.current = null;
      modeRef.current = "local_fallback";
      recordsRef.current = EMPTY_PROGRESS_MAP;
      return;
    }

    // Reset refs synchronously on account switch so User A data never leaks to User B.
    activeUserIdRef.current = userId;
    modeRef.current = "local_fallback";
    recordsRef.current = EMPTY_PROGRESS_MAP;

    let active = true;
    void fetchAllStudyProgress(userId).then((result) => {
      if (!active || activeUserIdRef.current !== userId) return;
      modeRef.current = result.mode;
      recordsRef.current = result.records;
      setState({
        loadedForUserId: userId,
        mode: result.mode,
        records: result.records,
        notice: result.notice,
        error: result.mode === "error" ? result.notice : null,
      });
    });

    return () => {
      active = false;
    };
  }, [userId]);

  const loading = Boolean(userId && state.loadedForUserId !== userId);
  const progressMap: TopicProgressMap = useMemo(
    () => (userId && state.loadedForUserId === userId ? state.records : EMPTY_PROGRESS_MAP),
    [userId, state.loadedForUserId, state.records],
  );

  const persistUpdate = useCallback(
    async (subjectSlug: SubjectSlug, topicId: string, patch: Partial<TopicProgressRecord>) => {
      const requestUserId = userId;
      if (!requestUserId || activeUserIdRef.current !== requestUserId) {
        return;
      }

      const previousRecords = recordsRef.current;
      const base = previousRecords[topicId] ?? createEmptyTopicProgress(subjectSlug, topicId);
      const nowIso = new Date().toISOString();
      const nextStatus: TopicStatus = patch.status ?? base.status;
      const optimistic: TopicProgressRecord = {
        ...base,
        ...patch,
        subject_slug: subjectSlug,
        topic_id: topicId,
        status: nextStatus,
        last_viewed_at: patch.last_viewed_at ?? nowIso,
        completed_at:
          nextStatus === "completed" ? (patch.completed_at ?? base.completed_at ?? nowIso) : null,
        updated_at: nowIso,
      };

      const optimisticMap = { ...previousRecords, [topicId]: optimistic };
      recordsRef.current = optimisticMap;
      setState((prev) => ({
        ...prev,
        loadedForUserId: requestUserId,
        records: optimisticMap,
        error: null,
      }));

      try {
        const result = await upsertStudyProgress(requestUserId, optimistic, modeRef.current);
        if (activeUserIdRef.current !== requestUserId) return;
        modeRef.current = result.mode;
        const nextMap = { ...recordsRef.current, [topicId]: result.record };
        recordsRef.current = nextMap;
        setState((prev) => ({
          ...prev,
          mode: result.mode,
          records: nextMap,
          notice: result.notice,
          error: null,
        }));
      } catch (err) {
        if (activeUserIdRef.current !== requestUserId) return;
        // Roll back optimistic change if remote Supabase upsert fails
        recordsRef.current = previousRecords;
        setState((prev) => ({
          ...prev,
          records: previousRecords,
          error: err instanceof Error ? err.message : "Could not save study progress.",
        }));
      }
    },
    [userId],
  );

  const getTopicProgress = useCallback(
    (subjectSlug: SubjectSlug, topicId: string): TopicProgressRecord => {
      return progressMap[topicId] ?? createEmptyTopicProgress(subjectSlug, topicId);
    },
    [progressMap],
  );

  const toggleBookmark = useCallback(
    async (subjectSlug: SubjectSlug, topicId: string) => {
      const current = recordsRef.current[topicId] ?? createEmptyTopicProgress(subjectSlug, topicId);
      await persistUpdate(subjectSlug, topicId, { is_bookmarked: !current.is_bookmarked });
    },
    [persistUpdate],
  );

  const setTopicStatus = useCallback(
    async (subjectSlug: SubjectSlug, topicId: string, status: TopicStatus) => {
      await persistUpdate(subjectSlug, topicId, { status });
    },
    [persistUpdate],
  );

  const toggleTopicComplete = useCallback(
    async (subjectSlug: SubjectSlug, topicId: string) => {
      const current = recordsRef.current[topicId] ?? createEmptyTopicProgress(subjectSlug, topicId);
      const nextStatus: TopicStatus = current.status === "completed" ? "in_progress" : "completed";
      await persistUpdate(subjectSlug, topicId, { status: nextStatus });
    },
    [persistUpdate],
  );

  const markTopicViewed = useCallback(
    async (subjectSlug: SubjectSlug, topicId: string) => {
      // Avoid noisy automatic failed writes while the remote connection is in error state;
      // explicit user actions (bookmark / complete) still retry Supabase.
      if (modeRef.current === "error") {
        return;
      }
      const current = recordsRef.current[topicId] ?? createEmptyTopicProgress(subjectSlug, topicId);
      const nextStatus: TopicStatus =
        current.status === "not_started" ? "in_progress" : current.status;
      await persistUpdate(subjectSlug, topicId, {
        status: nextStatus,
        last_viewed_at: new Date().toISOString(),
      });
    },
    [persistUpdate],
  );

  const getSubjectSummary = useCallback(
    (subjectSlug: SubjectSlug, totalTopics: number): SubjectProgressSummary =>
      computeSubjectProgress(subjectSlug, totalTopics, progressMap),
    [progressMap],
  );

  const refresh = useCallback(async () => {
    const requestUserId = userId;
    if (!requestUserId) return;
    const result = await fetchAllStudyProgress(requestUserId);
    if (activeUserIdRef.current !== requestUserId) return;
    modeRef.current = result.mode;
    recordsRef.current = result.records;
    setState({
      loadedForUserId: requestUserId,
      mode: result.mode,
      records: result.records,
      notice: result.notice,
      error: result.mode === "error" ? result.notice : null,
    });
  }, [userId]);

  return {
    progressMap,
    storageMode: state.mode,
    loading,
    notice: state.notice,
    error: state.error,
    getTopicProgress,
    getSubjectSummary,
    toggleBookmark,
    setTopicStatus,
    toggleTopicComplete,
    markTopicViewed,
    refresh,
  };
}
