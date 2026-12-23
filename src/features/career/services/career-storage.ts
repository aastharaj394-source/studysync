import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/features/auth/use-auth";
import { careerWorkspaceSchema, type CareerWorkspaceState } from "@/features/career/types";

const STORAGE_PREFIX = "studysync-career-workspace:";

export function createEmptyCareerWorkspace(): CareerWorkspaceState {
  return careerWorkspaceSchema.parse({});
}

export function readCareerWorkspace(userId: string): CareerWorkspaceState {
  if (typeof window === "undefined" || !userId) {
    return createEmptyCareerWorkspace();
  }
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${userId}`);
    if (!raw) return createEmptyCareerWorkspace();
    const parsed: unknown = JSON.parse(raw);
    const validated = careerWorkspaceSchema.safeParse(parsed);
    return validated.success ? validated.data : createEmptyCareerWorkspace();
  } catch {
    return createEmptyCareerWorkspace();
  }
}

export function writeCareerWorkspace(userId: string, state: CareerWorkspaceState): void {
  if (typeof window === "undefined" || !userId) return;
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${userId}`, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function computeResumeCompleteness(resume: CareerWorkspaceState["resume"]): {
  score: number;
  checks: Array<{ label: string; passed: boolean }>;
} {
  const checks = [
    {
      label: "Full name & contact info",
      passed: Boolean(resume.fullName.trim() && resume.email.trim()),
    },
    {
      label: "Profile links (GitHub or LinkedIn)",
      passed: Boolean(resume.github.trim() || resume.linkedin.trim()),
    },
    { label: "Clear summary (30+ chars)", passed: resume.summary.trim().length >= 30 },
    {
      label: "Education details",
      passed: Boolean(resume.educationDegree.trim() && resume.educationCollege.trim()),
    },
    { label: "Skills list", passed: resume.skills.split(",").filter((s) => s.trim()).length >= 3 },
    { label: "At least 1 project", passed: resume.projects.some((p) => p.name.trim().length > 0) },
    {
      label: "Quantified impact (numbers/%)",
      passed: /\d/.test(
        `${resume.summary} ${resume.projects.map((p) => p.bullets).join(" ")} ${resume.experience.map((e) => e.highlights).join(" ")}`,
      ),
    },
  ];
  const passedCount = checks.filter((c) => c.passed).length;
  return { score: Math.round((passedCount / checks.length) * 100), checks };
}

export function useCareerWorkspace() {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [state, setState] = useState<{ loadedUser: string | null; data: CareerWorkspaceState }>({
    loadedUser: null,
    data: createEmptyCareerWorkspace(),
  });

  useEffect(() => {
    if (!userId) return;
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setState({ loadedUser: userId, data: readCareerWorkspace(userId) });
    });
    return () => {
      active = false;
    };
  }, [userId]);

  const data = userId && state.loadedUser === userId ? state.data : createEmptyCareerWorkspace();

  const update = useCallback(
    (updater: (prev: CareerWorkspaceState) => CareerWorkspaceState) => {
      if (!userId) return;
      setState((prev) => {
        const base = prev.loadedUser === userId ? prev.data : readCareerWorkspace(userId);
        const next = updater(base);
        writeCareerWorkspace(userId, next);
        return { loadedUser: userId, data: next };
      });
    },
    [userId],
  );

  return { data, loading: Boolean(userId && state.loadedUser !== userId), update };
}
