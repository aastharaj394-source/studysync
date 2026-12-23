const ONBOARDING_SKIP_PREFIX = "studysync-onboarding-skipped:";

/**
 * Tracks a per-session onboarding skip so "Skip for now" does not immediately
 * bounce the user back to `/onboarding` via `RequireOnboardingComplete`.
 * Does NOT modify `profiles.onboarding_completed` in the database.
 */
export function markOnboardingSkipped(userId: string): void {
  if (typeof window === "undefined" || !userId) {
    return;
  }
  try {
    window.sessionStorage.setItem(`${ONBOARDING_SKIP_PREFIX}${userId}`, "true");
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function hasSkippedOnboarding(userId: string): boolean {
  if (typeof window === "undefined" || !userId) {
    return false;
  }
  try {
    return window.sessionStorage.getItem(`${ONBOARDING_SKIP_PREFIX}${userId}`) === "true";
  } catch {
    return false;
  }
}

export function clearOnboardingSkipped(userId: string): void {
  if (typeof window === "undefined" || !userId) {
    return;
  }
  try {
    window.sessionStorage.removeItem(`${ONBOARDING_SKIP_PREFIX}${userId}`);
  } catch {
    // Ignore storage errors
  }
}
