import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/features/auth/use-auth";
import {
  calculateCumulativeCgpa,
  computeAcademicOverview,
} from "@/features/academic-hub/lib/calculations";
import {
  ACADEMIC_LOCAL_FALLBACK_NOTICE,
  createEmptyAcademicSnapshot,
  deleteAcademicAssessmentRemote,
  deleteAcademicCourseRemote,
  deleteAcademicSemesterRemote,
  fetchAcademicHub,
  generateLocalId,
  saveAcademicAssessment,
  saveAcademicCourse,
  saveAcademicSemester,
  writeLocalAcademicSnapshot,
  writeLocalGradingScale,
} from "@/features/academic-hub/services/academic-service";
import type {
  AcademicAssessment,
  AcademicCourse,
  AcademicHubSnapshot,
  AcademicSemester,
  AcademicStorageMode,
  AssessmentStatus,
  GradingScaleId,
  NewAssessmentInput,
  NewCourseInput,
  NewSemesterInput,
} from "@/features/academic-hub/types";

interface HookState {
  loadedForUserId: string | null;
  mode: AcademicStorageMode;
  snapshot: AcademicHubSnapshot;
  notice: string | null;
  error: string | null;
}

const EMPTY_SNAPSHOT = createEmptyAcademicSnapshot();

const INITIAL_STATE: HookState = {
  loadedForUserId: null,
  mode: "local_fallback",
  snapshot: EMPTY_SNAPSHOT,
  notice: null,
  error: null,
};

export function useAcademicHub() {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [state, setState] = useState<HookState>(INITIAL_STATE);
  const activeUserIdRef = useRef<string | null>(userId);
  const snapshotRef = useRef<AcademicHubSnapshot>(EMPTY_SNAPSHOT);
  const modeRef = useRef<AcademicStorageMode>("local_fallback");

  useEffect(() => {
    activeUserIdRef.current = userId;
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      activeUserIdRef.current = null;
      snapshotRef.current = EMPTY_SNAPSHOT;
      modeRef.current = "local_fallback";
      return;
    }

    // Reset refs synchronously on account switch so User A data never leaks to User B.
    activeUserIdRef.current = userId;
    snapshotRef.current = EMPTY_SNAPSHOT;
    modeRef.current = "local_fallback";

    let active = true;
    void fetchAcademicHub(userId).then((res) => {
      if (!active || activeUserIdRef.current !== userId) return;
      snapshotRef.current = res.snapshot;
      modeRef.current = res.mode;
      setState({
        loadedForUserId: userId,
        mode: res.mode,
        snapshot: res.snapshot,
        notice: res.notice,
        error: res.mode === "error" ? res.notice : null,
      });
    });

    return () => {
      active = false;
    };
  }, [userId]);

  const loading = Boolean(userId && state.loadedForUserId !== userId);
  const snapshot = useMemo(
    () => (userId && state.loadedForUserId === userId ? state.snapshot : EMPTY_SNAPSHOT),
    [userId, state.loadedForUserId, state.snapshot],
  );

  /**
   * Commits in-memory UI state and persists to localStorage ONLY in `local_fallback` mode.
   * Cloud-mode writes never overwrite existing pre-migration localStorage snapshots.
   */
  const commitSnapshot = useCallback(
    (
      requestUserId: string,
      next: AcademicHubSnapshot,
      nextMode: AcademicStorageMode,
      options?: { persistLocal?: boolean },
    ) => {
      snapshotRef.current = next;
      modeRef.current = nextMode;
      if (options?.persistLocal ?? nextMode === "local_fallback") {
        writeLocalAcademicSnapshot(requestUserId, next);
      }
      setState((prev) => ({
        ...prev,
        loadedForUserId: requestUserId,
        mode: nextMode,
        snapshot: next,
        notice: nextMode === "local_fallback" ? ACADEMIC_LOCAL_FALLBACK_NOTICE : null,
        error: null,
      }));
    },
    [],
  );

  const rollbackSnapshot = useCallback(
    (requestUserId: string, prevSnapshot: AcademicHubSnapshot, err: unknown, fallback: string) => {
      if (activeUserIdRef.current !== requestUserId) return;
      snapshotRef.current = prevSnapshot;
      setState((s) => ({
        ...s,
        snapshot: prevSnapshot,
        error: err instanceof Error ? err.message : fallback,
      }));
    },
    [],
  );

  const setGradingScale = useCallback(
    (gradingScale: GradingScaleId) => {
      if (!userId) return;
      const next: AcademicHubSnapshot = { ...snapshotRef.current, grading_scale: gradingScale };
      snapshotRef.current = next;
      // Preserve any existing pre-migration local records while updating only the preference.
      writeLocalGradingScale(userId, gradingScale);
      setState((prev) => ({ ...prev, snapshot: next }));
    },
    [userId],
  );

  const upsertSemester = useCallback(
    async (input: NewSemesterInput & { id?: string }) => {
      const requestUserId = userId;
      if (!requestUserId || activeUserIdRef.current !== requestUserId) return;
      const prev = snapshotRef.current;
      const now = new Date().toISOString();
      const existing = input.id ? prev.semesters.find((s) => s.id === input.id) : undefined;
      const nextSemester: AcademicSemester = {
        id: existing?.id ?? generateLocalId("sem"),
        name: input.name.trim(),
        term_number: input.term_number,
        start_date: input.start_date ?? null,
        end_date: input.end_date ?? null,
        is_current: Boolean(input.is_current),
        sgpa_override: input.sgpa_override ?? null,
        created_at: existing?.created_at ?? now,
        updated_at: now,
      };

      const previouslyCurrent = nextSemester.is_current
        ? prev.semesters.filter((s) => s.id !== nextSemester.id && s.is_current)
        : [];

      const nextSemesters = [
        ...prev.semesters
          .filter((s) => s.id !== nextSemester.id)
          .map((s) => (nextSemester.is_current ? { ...s, is_current: false } : s)),
        nextSemester,
      ].sort((a, b) => a.term_number - b.term_number);

      const optimistic: AcademicHubSnapshot = { ...prev, semesters: nextSemesters };
      commitSnapshot(requestUserId, optimistic, modeRef.current, { persistLocal: false });

      try {
        const res = await saveAcademicSemester(requestUserId, nextSemester, modeRef.current);
        if (activeUserIdRef.current !== requestUserId) return;

        // Clear is_current on previously current remote rows so reload reflects a single active semester.
        if (res.mode === "supabase" && previouslyCurrent.length > 0) {
          await Promise.all(
            previouslyCurrent.map((oldSem) =>
              saveAcademicSemester(requestUserId, { ...oldSem, is_current: false }, "supabase"),
            ),
          );
          if (activeUserIdRef.current !== requestUserId) return;
        }

        commitSnapshot(requestUserId, optimistic, res.mode, {
          persistLocal: res.mode === "local_fallback",
        });
      } catch (err) {
        rollbackSnapshot(requestUserId, prev, err, "Could not save semester.");
        throw err;
      }
    },
    [userId, commitSnapshot, rollbackSnapshot],
  );

  const deleteSemester = useCallback(
    async (semesterId: string) => {
      const requestUserId = userId;
      if (!requestUserId || activeUserIdRef.current !== requestUserId) return;
      const prev = snapshotRef.current;
      const deletedCourseIds = new Set(
        prev.courses.filter((c) => c.semester_id === semesterId).map((c) => c.id),
      );
      const optimistic: AcademicHubSnapshot = {
        ...prev,
        semesters: prev.semesters.filter((s) => s.id !== semesterId),
        courses: prev.courses.filter((c) => c.semester_id !== semesterId),
        assessments: prev.assessments.map((a) => {
          const clearSemester = a.semester_id === semesterId;
          const clearCourse = Boolean(a.course_id && deletedCourseIds.has(a.course_id));
          if (!clearSemester && !clearCourse) return a;
          return {
            ...a,
            semester_id: clearSemester ? null : a.semester_id,
            course_id: clearCourse ? null : a.course_id,
          };
        }),
      };
      commitSnapshot(requestUserId, optimistic, modeRef.current, { persistLocal: false });

      try {
        const nextMode = await deleteAcademicSemesterRemote(
          requestUserId,
          semesterId,
          modeRef.current,
        );
        if (activeUserIdRef.current !== requestUserId) return;
        commitSnapshot(requestUserId, optimistic, nextMode, {
          persistLocal: nextMode === "local_fallback",
        });
      } catch (err) {
        rollbackSnapshot(requestUserId, prev, err, "Could not delete semester.");
        throw err;
      }
    },
    [userId, commitSnapshot, rollbackSnapshot],
  );

  const upsertCourse = useCallback(
    async (input: NewCourseInput & { id?: string }) => {
      const requestUserId = userId;
      if (!requestUserId || activeUserIdRef.current !== requestUserId) return;
      const prev = snapshotRef.current;
      const now = new Date().toISOString();
      const existing = input.id ? prev.courses.find((c) => c.id === input.id) : undefined;
      const held = Math.max(0, Math.floor(input.classes_held ?? existing?.classes_held ?? 0));
      const attended = Math.min(
        held,
        Math.max(0, Math.floor(input.classes_attended ?? existing?.classes_attended ?? 0)),
      );
      const nextCourse: AcademicCourse = {
        id: existing?.id ?? generateLocalId("crs"),
        semester_id: input.semester_id,
        code: input.code.trim().toUpperCase(),
        title: input.title.trim(),
        credits: input.credits,
        instructor: input.instructor ?? null,
        grade_point: input.grade_point ?? null,
        letter_grade: input.letter_grade ?? null,
        classes_held: held,
        classes_attended: attended,
        target_attendance_pct: input.target_attendance_pct ?? existing?.target_attendance_pct ?? 75,
        accent: input.accent ?? existing?.accent ?? "royal",
        created_at: existing?.created_at ?? now,
        updated_at: now,
      };

      const optimistic: AcademicHubSnapshot = {
        ...prev,
        courses: [...prev.courses.filter((c) => c.id !== nextCourse.id), nextCourse],
      };
      commitSnapshot(requestUserId, optimistic, modeRef.current, { persistLocal: false });

      try {
        const res = await saveAcademicCourse(requestUserId, nextCourse, modeRef.current);
        if (activeUserIdRef.current !== requestUserId) return;
        commitSnapshot(requestUserId, optimistic, res.mode, {
          persistLocal: res.mode === "local_fallback",
        });
      } catch (err) {
        rollbackSnapshot(requestUserId, prev, err, "Could not save course.");
        throw err;
      }
    },
    [userId, commitSnapshot, rollbackSnapshot],
  );

  const recordAttendance = useCallback(
    async (courseId: string, present: boolean) => {
      const target = snapshotRef.current.courses.find((c) => c.id === courseId);
      if (!target) return;
      await upsertCourse({
        ...target,
        classes_held: target.classes_held + 1,
        classes_attended: target.classes_attended + (present ? 1 : 0),
      });
    },
    [upsertCourse],
  );

  const deleteCourse = useCallback(
    async (courseId: string) => {
      const requestUserId = userId;
      if (!requestUserId || activeUserIdRef.current !== requestUserId) return;
      const prev = snapshotRef.current;
      const optimistic: AcademicHubSnapshot = {
        ...prev,
        courses: prev.courses.filter((c) => c.id !== courseId),
        assessments: prev.assessments.map((a) =>
          a.course_id === courseId ? { ...a, course_id: null } : a,
        ),
      };
      commitSnapshot(requestUserId, optimistic, modeRef.current, { persistLocal: false });

      try {
        const nextMode = await deleteAcademicCourseRemote(requestUserId, courseId, modeRef.current);
        if (activeUserIdRef.current !== requestUserId) return;
        commitSnapshot(requestUserId, optimistic, nextMode, {
          persistLocal: nextMode === "local_fallback",
        });
      } catch (err) {
        rollbackSnapshot(requestUserId, prev, err, "Could not delete course.");
        throw err;
      }
    },
    [userId, commitSnapshot, rollbackSnapshot],
  );

  const upsertAssessment = useCallback(
    async (input: NewAssessmentInput & { id?: string }) => {
      const requestUserId = userId;
      if (!requestUserId || activeUserIdRef.current !== requestUserId) return;
      const prev = snapshotRef.current;
      const now = new Date().toISOString();
      const existing = input.id ? prev.assessments.find((a) => a.id === input.id) : undefined;
      const status: AssessmentStatus = input.status ?? existing?.status ?? "pending";
      const nextAssessment: AcademicAssessment = {
        id: existing?.id ?? generateLocalId("asg"),
        semester_id: input.semester_id ?? null,
        course_id: input.course_id ?? null,
        title: input.title.trim(),
        kind: input.kind,
        due_date: input.due_date ?? null,
        priority: input.priority,
        status,
        weight_pct: input.weight_pct ?? null,
        notes: input.notes ?? null,
        completed_at: status === "completed" ? (existing?.completed_at ?? now) : null,
        created_at: existing?.created_at ?? now,
        updated_at: now,
      };

      const optimistic: AcademicHubSnapshot = {
        ...prev,
        assessments: [
          ...prev.assessments.filter((a) => a.id !== nextAssessment.id),
          nextAssessment,
        ],
      };
      commitSnapshot(requestUserId, optimistic, modeRef.current, { persistLocal: false });

      try {
        const res = await saveAcademicAssessment(requestUserId, nextAssessment, modeRef.current);
        if (activeUserIdRef.current !== requestUserId) return;
        commitSnapshot(requestUserId, optimistic, res.mode, {
          persistLocal: res.mode === "local_fallback",
        });
      } catch (err) {
        rollbackSnapshot(requestUserId, prev, err, "Could not save assessment.");
        throw err;
      }
    },
    [userId, commitSnapshot, rollbackSnapshot],
  );

  const toggleAssessmentComplete = useCallback(
    async (assessmentId: string) => {
      const target = snapshotRef.current.assessments.find((a) => a.id === assessmentId);
      if (!target) return;
      await upsertAssessment({
        ...target,
        status: target.status === "completed" ? "pending" : "completed",
      });
    },
    [upsertAssessment],
  );

  const deleteAssessment = useCallback(
    async (assessmentId: string) => {
      const requestUserId = userId;
      if (!requestUserId || activeUserIdRef.current !== requestUserId) return;
      const prev = snapshotRef.current;
      const optimistic: AcademicHubSnapshot = {
        ...prev,
        assessments: prev.assessments.filter((a) => a.id !== assessmentId),
      };
      commitSnapshot(requestUserId, optimistic, modeRef.current, { persistLocal: false });

      try {
        const nextMode = await deleteAcademicAssessmentRemote(
          requestUserId,
          assessmentId,
          modeRef.current,
        );
        if (activeUserIdRef.current !== requestUserId) return;
        commitSnapshot(requestUserId, optimistic, nextMode, {
          persistLocal: nextMode === "local_fallback",
        });
      } catch (err) {
        rollbackSnapshot(requestUserId, prev, err, "Could not delete assessment.");
        throw err;
      }
    },
    [userId, commitSnapshot, rollbackSnapshot],
  );

  const cgpaSummary = useMemo(
    () => calculateCumulativeCgpa(snapshot.semesters, snapshot.courses),
    [snapshot.semesters, snapshot.courses],
  );

  const overview = useMemo(() => computeAcademicOverview(snapshot), [snapshot]);

  const activeSemester = useMemo(
    () =>
      snapshot.semesters.find((s) => s.is_current) ??
      snapshot.semesters[snapshot.semesters.length - 1] ??
      null,
    [snapshot.semesters],
  );

  return {
    snapshot,
    activeSemester,
    cgpaSummary,
    overview,
    storageMode: state.mode,
    loading,
    notice: state.notice,
    error: state.error,
    setGradingScale,
    upsertSemester,
    deleteSemester,
    upsertCourse,
    recordAttendance,
    deleteCourse,
    upsertAssessment,
    toggleAssessmentComplete,
    deleteAssessment,
  };
}
