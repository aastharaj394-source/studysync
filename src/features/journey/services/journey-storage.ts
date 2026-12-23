import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/features/auth/use-auth";
import { journeyStateSchema, type JourneyState } from "@/features/journey/types";

const STORAGE_PREFIX = "studysync-journey:";

export function createEmptyJourneyState(): JourneyState {
  return journeyStateSchema.parse({});
}

export function readJourneyState(userId: string): JourneyState {
  if (typeof window === "undefined" || !userId) return createEmptyJourneyState();
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${userId}`);
    if (!raw) return createEmptyJourneyState();
    const parsed: unknown = JSON.parse(raw);
    const validated = journeyStateSchema.safeParse(parsed);
    return validated.success ? validated.data : createEmptyJourneyState();
  } catch {
    return createEmptyJourneyState();
  }
}

export function writeJourneyState(userId: string, state: JourneyState): void {
  if (typeof window === "undefined" || !userId) return;
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${userId}`, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function useJourneyWorkspace() {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [state, setState] = useState<{ loadedUser: string | null; data: JourneyState }>({
    loadedUser: null,
    data: createEmptyJourneyState(),
  });

  useEffect(() => {
    if (!userId) return;
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setState({ loadedUser: userId, data: readJourneyState(userId) });
    });
    return () => {
      active = false;
    };
  }, [userId]);

  const data = userId && state.loadedUser === userId ? state.data : createEmptyJourneyState();

  const update = useCallback(
    (updater: (prev: JourneyState) => JourneyState) => {
      if (!userId) return;
      setState((prev) => {
        const base = prev.loadedUser === userId ? prev.data : readJourneyState(userId);
        const next = updater(base);
        writeJourneyState(userId, next);
        return { loadedUser: userId, data: next };
      });
    },
    [userId],
  );

  return { data, loading: Boolean(userId && state.loadedUser !== userId), update };
}
