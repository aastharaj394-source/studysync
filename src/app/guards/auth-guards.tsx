import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";
import { BrandMark } from "@/components/shared/brand-mark";
import { hasSkippedOnboarding } from "@/features/onboarding/skip-state";
import { useAuth } from "@/features/auth/use-auth";
import { sanitizeInternalRedirect } from "@/features/auth/validation";

function AuthLoadingScreen({ label = "Checking your session..." }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center"
    >
      <div className="mb-6">
        <BrandMark subtitle="Student Life Organiser" />
      </div>
      <div className="w-full max-w-xs space-y-3">
        <Skeleton className="h-2.5 w-full rounded-full" />
        <Skeleton className="mx-auto h-2.5 w-2/3 rounded-full" />
      </div>
      <p className="mt-4 text-xs font-medium text-muted-foreground">{label}</p>
    </div>
  );
}

/**
 * Blocks unauthenticated users (and unverified email sessions) from protected routes.
 * Never bypasses auth when Supabase is unconfigured.
 */
export function RequireAuth() {
  const { loading, user, emailVerified } = useAuth();
  const location = useLocation();

  if (loading) {
    return <AuthLoadingScreen />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  if (!emailVerified) {
    return (
      <Navigate
        to="/verify-email"
        replace
        state={{ email: user.email ?? "", from: location.pathname + location.search }}
      />
    );
  }

  return <Outlet />;
}

/**
 * Redirects already-signed-in verified users away from login/signup pages.
 */
export function RequireGuest() {
  const { loading, user, emailVerified } = useAuth();
  const location = useLocation();

  if (loading) {
    return <AuthLoadingScreen />;
  }

  if (user && emailVerified) {
    const rawFrom = (location.state as { from?: string } | null)?.from;
    const destination = sanitizeInternalRedirect(rawFrom, "/dashboard");
    return <Navigate to={destination} replace />;
  }

  return <Outlet />;
}

/**
 * Redirects newly verified users to `/onboarding` ONLY when the `profiles` table is live
 * and reports `onboarding_completed === false` (or no profile row exists yet).
 *
 * When the remote `profiles` migration is still pending (`missing_schema`), users are
 * NOT trapped in a redirect loop — AppShell surfaces an honest status notice instead.
 */
export function RequireOnboardingComplete() {
  const { user, profileStatus, profile } = useAuth();

  if (profileStatus === "loading" || profileStatus === "idle") {
    return <AuthLoadingScreen label="Loading your workspace..." />;
  }

  const skippedThisSession = user?.id ? hasSkippedOnboarding(user.id) : false;

  if (
    profileStatus === "ready" &&
    (!profile || !profile.onboarding_completed) &&
    !skippedThisSession
  ) {
    return <Navigate to="/onboarding" replace />;
  }

  return <Outlet />;
}
